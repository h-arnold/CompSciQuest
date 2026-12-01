// Browser contract for ENG5-SCOREGAIN-01 (issue #5): the transcript shows a
// score line only on a real gain. Assertions are shape-based: the settled
// authority fixes no literal friendly wording (GAP-ENG5-01).
import { expect, test, type Page } from 'playwright/test';
import { rooms } from '../src/content/authored/rooms';
import {
  passAuthoredQuiz,
  scorePanel,
  seedStorage,
  startFromLiveSave,
  startNewGame,
  submit,
  transcript,
  waitForLine,
  watchConsole,
} from './helpers';

// Titles come from the generated authored room catalogue and are observed in
// the rendered transcript. No fabricated content or internal room ID is used.
const ROOM_TITLES = new Set(rooms.map((room) => room.title));
// Group 1 row 19: the Relay Hall is where the bin warden's scored quiz runs.
const RELAY_HALL_TITLE = 'The Relay Hall';

// The score gain is announced by exactly one line from formatEvent:
// `You earned <delta> point.` at a delta of 1 and `... points.` above it
// (application-and-ui.md section 6.1). Match that whole line so ordinary prose
// about a decimal point in a relay-room description or a quiz option is not
// mistaken for a gain (Group 4 and Group 7 reauthor).
function gainLines(lines: readonly string[]): readonly string[] {
  return lines.filter((line) => /^You earned \d+ points?\.$/u.test(line));
}

function currentRoom(lines: readonly string[]): string | undefined {
  for (let index = lines.length - 1; index >= 0; index -= 1) {
    const line = lines[index];
    if (line !== undefined && ROOM_TITLES.has(line)) return line;
  }
  return undefined;
}

// Canonical route observed in the running app: the hub's east socket reaches
// the Lexicon Dome, then the Relay Dock. The key and the engineer's rehearsal
// open the stair into the Relay Hall where the scored quiz runs.
async function reachRelayHallFromLiveSave(page: Page): Promise<void> {
  await startFromLiveSave(page, { 'tutorial-complete': true });
  await submit(page, 'east');
  await waitForLine(page, 'The Network Hub');
  await submit(page, 'east');
  await waitForLine(page, 'The Lexicon Dome');
  await submit(page, 'east');
  await waitForLine(page, 'The Relay Dock');
  await submit(page, 'take winding key');
  await waitForLine(page, '> take winding key');
  await submit(page, 'up');
  await waitForLine(page, 'The Switch Gallery');
  await submit(page, 'ask engineer about switch to bit');
  await waitForLine(page, '> ask engineer about switch to bit');
  await expect(page.locator('.quiz-panel')).toBeVisible();
  await passAuthoredQuiz(page, 'quiz-relay-prologue');
  await submit(page, 'use winding key on operating lever');
  await submit(page, 'up');
  await waitForLine(page, 'The Relay Hall');
}

const noConsoleErrors: () => readonly string[] = () => [];

test.describe('ENG5-SCOREGAIN-01 — score lines in the transcript', () => {
  let errors: () => readonly string[] = noConsoleErrors;

  test.beforeEach(async ({ page }) => {
    errors = watchConsole(page);
    await seedStorage(page, {});
  });

  test.afterEach(() => {
    expect(errors(), 'no console errors').toEqual([]);
  });

  test('ordinary commands with no gain add no score line', async ({ page }) => {
    await startNewGame(page);

    const log = page.locator('[role="log"]');
    await expect(log).toHaveAttribute('aria-live', 'polite');
    await expect(page.getByRole('textbox', { name: 'Command' })).toBeVisible();

    const initial = await transcript(page);
    expect(gainLines(initial)).toEqual([]);

    for (const command of ['look', 'inventory', 'look']) {
      await submit(page, command);
    }

    const lines = await transcript(page);
    expect(lines).toContain('> look');
    expect(lines).toContain('> inventory');
    expect(lines.length).toBeGreaterThan(initial.length);
    expect(gainLines(lines)).toEqual([]);
    await expect(scorePanel(page)).toContainText('Score: 0');
  });

  test('moves between rooms with no gain add no score line', async ({
    page,
  }) => {
    await startNewGame(page);

    await submit(page, 'east');
    await submit(page, 'north');

    const lines = await transcript(page);
    expect(lines).toContain('> east');
    expect(lines).toContain('> north');
    expect(gainLines(lines)).toEqual([]);
    await expect(scorePanel(page)).toContainText('Score: 0');
  });

  test('a real gain adds exactly one friendly line with no internal ID', async ({
    page,
  }) => {
    // Group 1 row 19: the Relay Hall is reached with the dock's winding key,
    // then the bin warden's authored quiz supplies the real score gain.
    await reachRelayHallFromLiveSave(page);
    await submit(page, 'ask bin warden about data types');
    await expect(page.locator('.quiz-panel')).toBeVisible();

    const beforeGain = await transcript(page);
    expect(currentRoom(beforeGain)).toBe(RELAY_HALL_TITLE);
    expect(gainLines(beforeGain)).toEqual([]);

    await passAuthoredQuiz(page, 'quiz-relay-types');

    const gains = gainLines(await transcript(page));
    expect(gains).toHaveLength(1);
    const line = gains[0] ?? '';
    expect(line).toMatch(/\d/);
    expect(line).not.toMatch(
      /room|puzzle|quiz|score-changed|reason|flag:|item-|:/i,
    );
    await expect(scorePanel(page)).toContainText('Score: 1');

    // Further no-gain commands do not repeat the line.
    await submit(page, 'look');
    expect(gainLines(await transcript(page))).toHaveLength(1);
  });
});
