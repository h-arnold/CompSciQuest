// Durable coverage for the W7 conversation click affordance: matrix rows
// W7F-CLICK-01, -02, -03 and -05. Transcript copy is pinned from the observed
// browser output in the functional verification and QA exploration reports,
// not from authored card prose. The click and keyboard paths submit the same
// printed index through the existing bare-number `select-topic` seam.
// Expectations aligned to the confirmed FS5/FS6/FS8 surfaces (fs10-e2e
// follow-up): no parenthesised topic line in the transcript (FS5-01
// suppression), the chrome hint paragraph after the options with no
// aria-live (FS6-01/02/04; hint absence in quiz and zero-option states is
// pinned by Vitest FS6-03/06), and Tab reachability past the FS8 sidebar
// entries that now precede the wrap (FS8-51).
import { expect, test, type Locator, type Page } from 'playwright/test';
import {
  CHROME_HINT,
  expectWorkspace,
  linesSince,
  seedStorage,
  startNewGame,
  submit,
  transcript,
  transcriptCount,
  waitForLine,
  watchConsole,
} from './helpers';

const DEFAULT_LABEL = 'What should I do next?';
const ROUTE_LABEL = 'Which route is open?';
// Observed printed order in the Network Hub: the catch-all, the route, then
// the three hub-scoped topics. The printed index is derived from that order.
const OPTION_LABELS = [
  DEFAULT_LABEL,
  ROUTE_LABEL,
  'Why is the hub in the middle of everything?',
  'When were hubs last widely used?',
  'Why is it still on the specification?',
];
const ROUTE_INDEX = OPTION_LABELS.indexOf(ROUTE_LABEL) + 1;
const REMAINING_OPTION_LABELS = OPTION_LABELS.filter(
  (label) => label !== ROUTE_LABEL,
);

// Verbatim transcript replies observed in the running app on port 5174. The
// default topic rotates, so its first reply is the one pinned here.
const DEFAULT_REPLY =
  'From the arrival bay, east leads to the Network Hub, where the lessons begin. South leads to the Assistance Ward and the controls tutorial, if you want it. I have every confidence in you.';
const ROUTE_REPLY =
  'A very sensible question. The south route leads to the optional Assistance Ward tutorial. East and north reach teaching areas. You may start without attempting the tutorial. The west route returns you to arrival. North from the ward brings you back here.';
const UNKNOWN_REPLY =
  'Nothing here answers to that. Have a look around, or type help for the controls.';
const FOCUS_OUTLINE = {
  outlineStyle: 'solid',
  outlineWidth: '2px',
  outlineColor: 'rgb(26, 79, 138)',
};
const noConsoleErrors: () => readonly string[] = () => [];

async function options(page: Page): Promise<string[]> {
  return page.locator('.conversation-options button').allTextContents();
}

async function openHubConversation(page: Page): Promise<void> {
  await startNewGame(page);
  await submit(page, 'east');
  await waitForLine(page, 'The Network Hub');
  await submit(page, 'talk-to AI');
  await waitForLine(page, '> talk-to AI');
  await expect(page.locator('.conversation-options > li')).toHaveCount(
    OPTION_LABELS.length,
  );
}

// The command textbox keeps focus after a submission; the confirmed order
// from the input is the FS8 sidebar entries, footer links, Dark mode, tabs,
// log, then the options (fs6-menu-chrome QA tab-order record). Tab until the
// requested option owns focus rather than hard-coding the tab count; the
// bound only needs to cover that wrap, and the test still fails if the
// option is never reached.
async function focusOptionByTab(page: Page, option: Locator): Promise<void> {
  for (let tab = 0; tab < 32; tab += 1) {
    await page.keyboard.press('Tab');
    const focused = await option.evaluate(
      (element) => element === document.activeElement,
    );
    if (focused) return;
  }
  throw new Error('Conversation option was not reachable by Tab');
}

test.describe('numbered conversation menu interaction', () => {
  let errors: () => readonly string[] = noConsoleErrors;
  let warnings: string[] = [];

  test.beforeEach(async ({ page }) => {
    errors = watchConsole(page);
    warnings = [];
    page.on('console', (message) => {
      // Content warnings are intended boot diagnostics, covered by unit tests.
      if (
        message.type() === 'warning' &&
        !message.text().startsWith('Content warning:')
      ) {
        warnings.push(message.text());
      }
    });
    await seedStorage(page, {});
  });

  test.afterEach(() => {
    expect(errors(), 'no console errors').toEqual([]);
    expect(warnings, 'no console warnings').toEqual([]);
  });

  test('W7F-CLICK-02 — the panel keeps its labelled ordered-list DOM and authored labels', async ({
    page,
  }) => {
    await startNewGame(page);
    const panel = page.locator('.conversation-panel');
    await expect(panel).toBeHidden();

    await submit(page, 'east');
    await submit(page, 'talk-to AI');

    await expect(panel).toBeVisible();
    await expect(panel).toHaveAttribute('role', 'region');
    await expect(panel).toHaveAttribute('aria-label', 'Conversation');
    // FS6-01: two paragraphs — the Talking line, then the chrome hint
    // after the options (its position is pinned below, after the list).
    await expect(panel.locator('p')).toHaveCount(2);
    await expect(panel.locator('p').first()).toHaveText('Talking with the AI.');
    const hint = panel.locator('p').last();
    await expect(hint).toHaveText(CHROME_HINT);
    expect(await hint.getAttribute('aria-live')).toBeNull();
    await expect(hint.locator('code')).toHaveCount(0);
    const list = panel.locator('ol.conversation-options');
    await expect(list).toHaveCount(1);
    expect(
      await list.evaluate((element) => getComputedStyle(element).listStyleType),
    ).toBe('decimal');

    const items = list.locator('li');
    await expect(items).toHaveCount(OPTION_LABELS.length);
    expect(await options(page)).toEqual(OPTION_LABELS);
    const itemElements = await items.all();
    for (const item of itemElements) {
      const button = item.locator('button');
      await expect(button).toHaveCount(1);
      await expect(button).toHaveAttribute('type', 'button');
      expect(await button.textContent()).toBe(await item.textContent());
      expect(await button.textContent()).not.toMatch(/^\d/u);
    }
    await expect(page.locator('.output-log')).toHaveAttribute(
      'aria-live',
      'polite',
    );
    await expect(list).not.toContainText(CHROME_HINT);

    // FS6-02: ending the conversation hides the panel and its hint.
    await submit(page, 'bye');
    await expect(panel).toBeHidden();
    await expect(panel.locator('p')).toHaveCount(0);
  });

  test('W7F-CLICK-01 regression — clicking the previously inert option now adds its reply to the transcript', async ({
    page,
  }) => {
    // Regression: clicking "Which route is open?" used to produce no log entry
    // and leave the menu unchanged.
    await openHubConversation(page);
    const before = await transcriptCount(page);

    await page.getByRole('button', { name: ROUTE_LABEL, exact: true }).click();

    // FS5-01: no parenthesised topic line follows the reply.
    expect(await linesSince(page, before)).toEqual([
      `> ${ROUTE_INDEX}`,
      ROUTE_REPLY,
    ]);
    await expect(
      page.getByRole('button', { name: ROUTE_LABEL, exact: true }),
    ).toHaveCount(0);
    await expect(page.locator('.conversation-options button')).toHaveCount(
      REMAINING_OPTION_LABELS.length,
    );
    expect(await options(page)).toEqual(REMAINING_OPTION_LABELS);
  });

  test('W7F-CLICK-01 — click and bare digit use the same printed index and consume the same option', async ({
    page,
  }) => {
    await openHubConversation(page);
    const beforeClick = await transcriptCount(page);
    await page.getByRole('button', { name: ROUTE_LABEL, exact: true }).click();
    const clicked = await linesSince(page, beforeClick);

    await page.goto('./');
    await page.getByRole('button', { name: 'New Game' }).click();
    await expectWorkspace(page);
    await submit(page, 'east');
    await submit(page, 'talk-to AI');
    const beforeTyped = await transcriptCount(page);
    await submit(page, String(ROUTE_INDEX));

    expect(clicked[0]).toBe(`> ${ROUTE_INDEX}`);
    expect(await linesSince(page, beforeTyped)).toEqual(clicked);
    expect(await transcript(page)).not.toContain(
      `> select-topic ${ROUTE_INDEX}`,
    );
  });

  test('W7F-CLICK-03 — Tab then Enter activates the focused option', async ({
    page,
  }) => {
    await openHubConversation(page);
    const option = page.getByRole('button', {
      name: ROUTE_LABEL,
      exact: true,
    });
    await expect(page.getByRole('textbox', { name: 'Command' })).toBeFocused();

    await focusOptionByTab(page, option);
    expect(
      await option.evaluate((element) => {
        const style = getComputedStyle(element);
        return {
          outlineStyle: style.outlineStyle,
          outlineWidth: style.outlineWidth,
          outlineColor: style.outlineColor,
        };
      }),
    ).toEqual(FOCUS_OUTLINE);
    const before = await transcriptCount(page);
    await page.keyboard.press('Enter');

    expect(await linesSince(page, before)).toEqual([
      `> ${ROUTE_INDEX}`,
      ROUTE_REPLY,
    ]);
    await expect(option).toHaveCount(0);
  });

  test('W7F-CLICK-03 — Tab then Space activates the focused option', async ({
    page,
  }) => {
    await openHubConversation(page);
    const option = page.getByRole('button', {
      name: DEFAULT_LABEL,
      exact: true,
    });
    await expect(page.getByRole('textbox', { name: 'Command' })).toBeFocused();

    await focusOptionByTab(page, option);
    expect(
      await option.evaluate((element) => {
        const style = getComputedStyle(element);
        return {
          outlineStyle: style.outlineStyle,
          outlineWidth: style.outlineWidth,
          outlineColor: style.outlineColor,
        };
      }),
    ).toEqual(FOCUS_OUTLINE);
    const before = await transcriptCount(page);
    await page.keyboard.press('Space');

    expect(await linesSince(page, before)).toEqual(['> 1', DEFAULT_REPLY]);
    // The default topic rotates rather than being consumed, so it is listed again.
    await expect(option).toHaveCount(1);
  });

  test('W7F-CLICK-05 — a bare digit selects the printed topic and an out-of-range digit is refused', async ({
    page,
  }) => {
    await openHubConversation(page);
    const beforeValid = await transcriptCount(page);
    await submit(page, String(ROUTE_INDEX));
    expect(await linesSince(page, beforeValid)).toEqual([
      `> ${ROUTE_INDEX}`,
      ROUTE_REPLY,
    ]);

    const outOfRange = String(REMAINING_OPTION_LABELS.length + 1);
    const beforeInvalid = await transcriptCount(page);
    await submit(page, outOfRange);
    expect(await linesSince(page, beforeInvalid)).toEqual([
      `> ${outOfRange}`,
      `Choose a number from 1 to ${REMAINING_OPTION_LABELS.length}.`,
    ]);
    expect(await options(page)).toEqual(REMAINING_OPTION_LABELS);
  });

  test('W7F-CLICK-05 — typed topic text stays unknown and leaves the menu intact', async ({
    page,
  }) => {
    await openHubConversation(page);
    const typedForms = [
      DEFAULT_LABEL,
      `(${DEFAULT_LABEL})`,
      ROUTE_LABEL,
      'route',
    ];
    for (const raw of typedForms) {
      const before = await transcriptCount(page);
      await submit(page, raw);
      expect(await linesSince(page, before)).toEqual([
        `> ${raw}`,
        UNKNOWN_REPLY,
      ]);
      expect(await options(page)).toEqual(OPTION_LABELS);
    }
    expect(await transcript(page)).not.toContain(ROUTE_REPLY);
    expect(await transcript(page)).not.toContain(`(${ROUTE_LABEL})`);
  });

  test('W7F-CLICK-05 regression — ask with an about clause continues the conversation and leaves the options visible', async ({
    page,
  }) => {
    // Regression: `ask AI about …` used to fall through to the unknown reply.
    // It is a talk-to alias now, so the about clause is accepted and ignored.
    await openHubConversation(page);
    const before = await transcriptCount(page);
    await submit(page, 'ask AI about which route is open');

    const lines = await linesSince(page, before);
    expect(lines[0]).toBe('> ask AI about which route is open');
    expect(lines).not.toContain(UNKNOWN_REPLY);
    // The about clause is ignored and the default topic answers, with no
    // parenthesised topic line after it (FS5-01).
    expect(lines).toEqual([
      '> ask AI about which route is open',
      DEFAULT_REPLY,
    ]);
    await expect(page.locator('.conversation-panel')).toBeVisible();
    expect(await options(page)).toEqual(OPTION_LABELS);
  });
});
