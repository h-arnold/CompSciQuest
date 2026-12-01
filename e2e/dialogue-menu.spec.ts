// E2E-DM-E2E-1 browser contract for the conversation menu and bare number
// selection. The command sequence was confirmed by the functional playtest in
// PLAYTEST_DM_D.md and the row's document anchors in application-and-ui.md
// section 7. The menu number is a CSS generated ordered list marker, so every
// assertion reads the list item text and never the literal marker.
import { expect, test, type Page } from 'playwright/test';
import {
  seedStorage,
  startNewGame,
  submit,
  transcript,
  waitForLine,
  watchConsole,
} from './helpers';

const TOPIC_LABEL = 'You could ask Nia what she noticed.';
const TOPIC_REPLY =
  "Nia points to the card's chipped corner without waiting to be told.";
const FREE_TEXT_REPLY =
  'I do not need the AI to name the detail first. I can look, then say what I noticed.';

function conversation(page: Page) {
  return page.getByRole('region', { name: 'Conversation' });
}

const noConsoleErrors: () => readonly string[] = () => [];

test.describe('E2E-DM-E2E-1 conversation menu', () => {
  let errors: () => readonly string[] = noConsoleErrors;

  test.beforeEach(async ({ page }) => {
    errors = watchConsole(page);
    await seedStorage(page, {});
  });

  test.afterEach(() => {
    expect(errors(), 'no console errors').toEqual([]);
  });

  test('E2E-DM-E2E-1: menu opens on talk, number selects, out of range is refused, free text still resolves', async ({
    page,
  }) => {
    await startNewGame(page);
    await waitForLine(page, 'The Arrival Bay');

    // Idle baseline. The hidden panel is absent from the accessibility tree,
    // and no ordered list is rendered anywhere on the page yet.
    await expect(conversation(page)).toHaveCount(0);
    await expect(page.locator('ol')).toHaveCount(0);

    // Walk to the Intake Bay through the authored route.
    await submit(page, 'east');
    await waitForLine(page, 'The Network Hub');
    await submit(page, 'south');
    await waitForLine(page, 'Intake Bay');

    // The playtest asks Nia about the card before opening the conversation.
    // That step sets up the single topic offered by the menu below.
    await submit(page, 'ask Nia about the observation card');
    await waitForLine(
      page,
      'Nia keeps the pencil point above the chip and turns to the AI.',
    );

    // Opening the conversation reveals the panel with its single option.
    await submit(page, 'talk Nia');
    await waitForLine(page, TOPIC_REPLY);
    const panel = conversation(page);
    const options = panel.locator('ol > li');
    await expect(panel).toBeVisible();
    await expect(panel).toContainText('Talking with Nia.');
    await expect(panel.locator('ol')).toHaveCount(1);
    await expect(options).toHaveCount(1);
    await expect(options.first()).toHaveText(TOPIC_LABEL);

    // A bare number matching the sole entry speaks that topic and leaves the
    // menu in place.
    await submit(page, '1');
    await waitForLine(page, TOPIC_REPLY);
    await expect(panel).toBeVisible();
    await expect(options).toHaveCount(1);
    await expect(options.first()).toHaveText(TOPIC_LABEL);

    // An out of range number appends only the echo and the refusal. The log is
    // append only, so slicing off the earlier lines proves no topic reply was
    // added. The menu stays open and unchanged.
    const beforeRefusal = await transcript(page);
    await submit(page, '2');
    await waitForLine(page, 'Choose a number from 1 to 1.');
    const afterRefusal = await transcript(page);
    expect(afterRefusal.slice(0, beforeRefusal.length)).toEqual(beforeRefusal);
    expect(afterRefusal.slice(beforeRefusal.length)).toEqual([
      '> 2',
      'Choose a number from 1 to 1.',
    ]);
    await expect(panel).toBeVisible();
    await expect(options).toHaveCount(1);
    await expect(options.first()).toHaveText(TOPIC_LABEL);

    // Free text resolves to its own topic while the numbered menu remains.
    await submit(page, 'ask Nia about the tally token');
    await waitForLine(page, FREE_TEXT_REPLY);
    await expect(panel).toBeVisible();
    await expect(options).toHaveCount(1);
    await expect(options.first()).toHaveText(TOPIC_LABEL);
  });
});
