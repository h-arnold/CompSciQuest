// ENG13-INVENTORY-01 — browser evidence that the inventory reply names carried
// items from the catalogue and that bookkeeping never leaks a "moved from"
// debug fragment. Flows use the running app and real authored IDs; no event
// seam is injected.
import { expect, test, type Page } from 'playwright/test';
import {
  passAuthoredQuiz,
  seedStorage,
  startFromLiveSave,
  startNewGame,
  submit,
  transcript,
  waitForLine,
  watchConsole,
} from './helpers';

const CARTRIDGE_ID = 'item-comic-sans-cartridge';
const CARTRIDGE_NAME = 'comic sans cartridge';

// Wordings reported in PLAYTEST_ISSUES #5/#8/#13 and settled for suppression.
// These must remain absent from the pickup batch and the later inventory reply.
const DEBUG_FRAGMENTS = [
  /moved from/u,
  /to player\./u,
  /item-moved/u,
  new RegExp(`${CARTRIDGE_ID} moved from`, 'u'),
];

test.beforeEach(async ({ page }) => {
  await seedStorage(page);
});

// Canonical route observed in the running app: the live save starts in the
// Arrival Bay, the first east reaches the Network Hub, the second the Lexicon
// Dome and the third the Relay Dock. Taking the winding key and rehearsing with
// the engineer opens the Relay Hall stair.
async function reachRelayHallFromArrival(page: Page): Promise<void> {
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

function noDebugFragments(lines: readonly string[]): void {
  for (const pattern of DEBUG_FRAGMENTS) {
    expect(
      lines.filter((line) => pattern.test(line)),
      `no transcript line matching ${pattern.toString()}`,
    ).toEqual([]);
  }
}

async function command(page: Page, raw: string): Promise<string[]> {
  const beforeLines = await transcript(page);
  const before = beforeLines.length;
  await submit(page, raw);
  await page.waitForFunction(
    ({ text, count }) =>
      [...document.querySelectorAll('.output-log > div')]
        .slice(count)
        .some((line) => line.textContent === `> ${text}`),
    { text: raw, count: before },
  );
  const lines = await transcript(page);
  return lines.slice(before);
}

test('ENG13-INVENTORY-01 — an empty inventory yields the friendly line', async ({
  page,
}) => {
  const errors = watchConsole(page);
  await page.goto('./');
  await expect(page.getByRole('button', { name: 'Continue' })).toBeDisabled();
  await page.getByRole('button', { name: 'New Game' }).click();
  await expect(page.locator('.workspace')).toBeVisible();

  expect(await command(page, 'inventory')).toEqual([
    '> inventory',
    'You are carrying nothing.',
  ]);

  await expect(page.getByRole('log')).toHaveAttribute('aria-live', 'polite');
  await expect(page.getByRole('textbox', { name: 'Command' })).toBeVisible();
  expect(errors()).toEqual([]);
});

test('ENG13-INVENTORY-01 — the carried cartridge is named, never shown as an ID', async ({
  page,
}) => {
  const errors = watchConsole(page);
  // The hub's east socket requires the ward calibration mark, so the route
  // precondition is seeded in the live save before the inventory check.
  await startFromLiveSave(page, { 'tutorial-complete': true });
  expect(await command(page, 'inventory')).toContain(
    'You are carrying nothing.',
  );

  // Groups 1 and 4 seam: the winding key prevents the gallery hazard, the
  // engineer's rehearsal opens the up arch, and the cartridge starts in the
  // Relay Hall.
  await reachRelayHallFromArrival(page);

  const pickup = await command(page, 'take cartridge');
  expect(pickup).toContain('Taken.');
  noDebugFragments(pickup);

  const reply = await command(page, 'inventory');
  // Group 1: the seam also carries the dock's winding key, so the reply names
  // both items. The assertion still pins that the cartridge is named in the
  // friendly line and never rendered as its catalogue ID.
  expect(reply).toHaveLength(2);
  expect(reply[0]).toBe('> inventory');
  expect(reply[1]).toContain(CARTRIDGE_NAME);
  expect(reply[1]).toContain('winding key');
  expect(reply.join('\n')).not.toContain(CARTRIDGE_ID);
  noDebugFragments(reply);

  const full = await transcript(page);
  noDebugFragments(full);
  expect(full.join('\n')).not.toContain(
    `${CARTRIDGE_NAME} moved from room-relay-hall to player.`,
  );

  await page.locator('.output-log').evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  await page.screenshot({
    path: '.opencode/scratchpad/slices/engine-issue-13/screenshots/e2e-inventory-with-item.png',
    fullPage: true,
  });

  expect(errors()).toEqual([]);
});

test('ENG13-INVENTORY-01 — transcript interface reflows without horizontal overflow', async ({
  page,
}) => {
  const errors = watchConsole(page);
  await startNewGame(page);

  await expect(page.getByRole('log')).toHaveAttribute('role', 'log');
  await expect(page.getByRole('textbox', { name: 'Command' })).toBeVisible();

  await page.setViewportSize({ width: 375, height: 812 });
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
  expect(errors()).toEqual([]);
});
