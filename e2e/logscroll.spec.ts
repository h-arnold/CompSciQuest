// UI-LOGSCROLL-01..05 — browser E2E for OutputLog scroll behaviour on an
// overflowing `.output-log`. Pins observable scroll geometry and the
// `role="log"` / `aria-live="polite"` seam, not private internals; no generated
// copy is re-pinned. A turn starts at its echoed command: a response shorter
// than the panel clamps to the newest line, and a longer one leaves that first
// line at the top so the rest is read by scrolling down. Confirmed by browser
// exploration QA and W7 playtest:
// .opencode/scratchpad/slices/ui-log-scroll*/qa-report.md,
// .opencode/scratchpad/slices/ui-log-scroll-resize/qa-report.md,
// PLAYTEST-issue1-arrival-ai-final2.md §Steps 8–12. Matrix IDs in test names.
import { expect, test, type Page } from 'playwright/test';
import {
  readStorage,
  SAVE_KEY,
  scorePanel,
  seedStorage,
  startNewGame,
  submit,
  watchConsole,
} from './helpers';

// PIN_TOLERANCE_PX in src/ui/OutputLog.ts: sub-pixel rounding in scroll range.
const PIN_TOLERANCE_PX = 2;

const WIDE = { width: 1280, height: 900 };
const NARROW = { width: 390, height: 844 };

// A command whose response is taller than the panel at every viewport, so the
// anchored position and the scroll range never coincide by accident.
const LONG_RESPONSE_COMMAND = 'help';

interface LogGeometry {
  readonly scrollTop: number;
  readonly distanceFromBottom: number;
  readonly overflowing: boolean;
  readonly paddingTop: number;
  // Distance from the panel's inner top edge to the first line of the last
  // turn, or null when no command echo is present.
  readonly turnStartOffset: number | undefined;
  readonly turnStartText: string | undefined;
}

async function logGeometry(page: Page): Promise<LogGeometry> {
  return page.locator('.output-log').evaluate((element) => {
    const paddingTop = Number(
      getComputedStyle(element).paddingTop.replace('px', ''),
    );
    const panelTop = element.getBoundingClientRect().top + element.clientTop;
    const echoes = [...element.children].filter((child) =>
      child.textContent?.startsWith('> '),
    );
    const turnStart = echoes.at(-1);
    return {
      scrollTop: element.scrollTop,
      distanceFromBottom:
        element.scrollHeight - element.clientHeight - element.scrollTop,
      overflowing: element.scrollHeight > element.clientHeight,
      paddingTop,
      turnStartOffset:
        turnStart === undefined
          ? undefined
          : turnStart.getBoundingClientRect().top - panelTop,
      turnStartText: turnStart?.textContent,
    };
  });
}

async function expectLogSemantics(page: Page): Promise<void> {
  const log = page.locator('.output-log');
  await expect(log).toHaveAttribute('role', 'log');
  await expect(log).toHaveAttribute('aria-live', 'polite');
}

async function expectOverflowing(page: Page): Promise<void> {
  await expect
    .poll(
      async () => {
        const geometry = await logGeometry(page);
        return geometry.overflowing;
      },
      { message: '.output-log overflows' },
    )
    .toBe(true);
}

// The newest turn ends at the foot of the panel because its whole response fits.
async function expectPinnedToLatest(page: Page): Promise<void> {
  await expectLogSemantics(page);
  await expectOverflowing(page);
  await expect
    .poll(
      async () => {
        const geometry = await logGeometry(page);
        return Math.abs(geometry.distanceFromBottom);
      },
      { message: 'distance from bottom is 0 within PIN_TOLERANCE_PX' },
    )
    .toBeLessThanOrEqual(PIN_TOLERANCE_PX);
}

// The newest turn begins at the top of the panel, with more of it below.
async function expectTurnStartAtTop(page: Page): Promise<void> {
  await expectLogSemantics(page);
  await expectOverflowing(page);
  await expect
    .poll(async () => {
      const geometry = await logGeometry(page);
      return geometry.turnStartText;
    })
    .toBe(`> ${LONG_RESPONSE_COMMAND}`);
  await expect
    .poll(
      async () => {
        const geometry = await logGeometry(page);
        return Math.abs(geometry.turnStartOffset! - geometry.paddingTop);
      },
      {
        message: 'first line of the turn sits at the top of the panel',
      },
    )
    .toBeLessThanOrEqual(PIN_TOLERANCE_PX);
  const geometry = await logGeometry(page);
  expect(geometry.distanceFromBottom).toBeGreaterThan(PIN_TOLERANCE_PX);
}

// Start a fresh New Game and submit ordinary `look` commands (no invented
// trigger/precondition; `look` produces fresh output and no save/score change)
// until the transcript overflows and each turn still fits the panel.
async function produceOverflowingPinnedLog(page: Page): Promise<void> {
  await startNewGame(page);
  await submit(page, 'look');
  await submit(page, 'look');
  await submit(page, 'look');
  await expectPinnedToLatest(page);
}

// Deliberate scroll-back: move to an earlier position and leave the log idle.
async function scrollBack(page: Page): Promise<number> {
  await page.locator('.output-log').evaluate((element) => {
    element.scrollTop = 0;
  });
  await expect
    .poll(async () => {
      const geometry = await logGeometry(page);
      return geometry.scrollTop;
    })
    .toBe(0);
  const geometry = await logGeometry(page);
  return geometry.scrollTop;
}

interface StateSnapshot {
  readonly save: string | null;
  readonly score: string;
  readonly transcriptLength: number;
}

async function stateSnapshot(page: Page): Promise<StateSnapshot> {
  return {
    save: await readStorage(page, SAVE_KEY),
    score: (await scorePanel(page).textContent()) ?? '',
    transcriptLength: await page.locator('.output-log > div').count(),
  };
}

const noConsoleErrors: () => readonly string[] = () => [];

test.describe('UI-LOGSCROLL transcript scroll behaviour', () => {
  let errors: () => readonly string[] = noConsoleErrors;

  test.beforeEach(async ({ page }) => {
    errors = watchConsole(page);
    await seedStorage(page, {});
  });

  test.afterEach(() => {
    expect(errors(), 'no console errors').toEqual([]);
  });

  test('E2E-LOGSCROLL-01 / UI-LOGSCROLL-01 — a turn that fits the panel clamps to the newest line', async ({
    page,
  }) => {
    await page.setViewportSize(WIDE);
    await produceOverflowingPinnedLog(page);

    // Submit one ordinary command producing fresh output; once the whole batch
    // is appended, distance = scrollHeight - clientHeight - scrollTop = 0.
    const beforeLength = await page.locator('.output-log > div').count();
    await submit(page, 'look');

    await expectPinnedToLatest(page);
    await expect
      .poll(async () => page.locator('.output-log > div').count())
      .toBeGreaterThan(beforeLength);
    // Player-command echo `> <raw input>` is present; echo stays plain.
    await expect(
      page.locator('.output-log').getByText('> look', { exact: true }).last(),
    ).toBeVisible();
  });

  test('E2E-LOGSCROLL-02 / UI-LOGSCROLL-02 — a long response starts at the top of the panel and scrolls down from there', async ({
    page,
  }) => {
    // Narrow viewport: the documented mobile case where a response is taller
    // than the panel.
    await page.setViewportSize(NARROW);
    await startNewGame(page);
    await submit(page, LONG_RESPONSE_COMMAND);

    await expectTurnStartAtTop(page);
    // The rest of the response is reachable by scrolling down.
    const atTop = await logGeometry(page);
    await page.locator('.output-log').evaluate((element) => {
      element.scrollTop = element.scrollHeight;
    });
    await expect
      .poll(async () => {
        const geometry = await logGeometry(page);
        return Math.abs(geometry.distanceFromBottom);
      })
      .toBeLessThanOrEqual(PIN_TOLERANCE_PX);
    const atBottom = await logGeometry(page);
    expect(atBottom.scrollTop).toBeGreaterThan(atTop.scrollTop);
  });

  test('E2E-LOGSCROLL-03 / UI-LOGSCROLL-03 — idle scroll-back is not yanked; no state change; fresh output re-anchors', async ({
    page,
  }) => {
    await page.setViewportSize(NARROW);
    await startNewGame(page);
    await submit(page, LONG_RESPONSE_COMMAND);
    await expectTurnStartAtTop(page);

    // One ordinary command: player-command echo plus Markdown block output in
    // the same turn; no save/load/import/download/restart is involved.
    const beforeLength = await page.locator('.output-log > div').count();
    await submit(page, LONG_RESPONSE_COMMAND);
    await expectTurnStartAtTop(page);
    await expect(
      page
        .locator('.output-log')
        .getByText(`> ${LONG_RESPONSE_COMMAND}`, { exact: true })
        .last(),
    ).toBeVisible();
    await expect
      .poll(async () => page.locator('.output-log > div').count())
      .toBeGreaterThan(beforeLength + 1);

    // Snapshot state before an idle scroll-back.
    const beforeIdle = await stateSnapshot(page);
    const scrolledTop = await scrollBack(page);

    // Idle scroll-back: no new output; the viewport is not moved back to the
    // anchored or newest line while idle; no save/score/state change.
    const afterIdle = await logGeometry(page);
    expect(afterIdle.scrollTop).toBe(scrolledTop);
    expect(afterIdle.distanceFromBottom).toBeGreaterThan(PIN_TOLERANCE_PX);
    expect(await stateSnapshot(page)).toEqual(beforeIdle);
    await expectLogSemantics(page);

    // Fresh output after scroll-back re-anchors the transcript.
    await submit(page, LONG_RESPONSE_COMMAND);
    await expectTurnStartAtTop(page);
  });

  test('E2E-LOGSCROLL-04 / UI-LOGSCROLL-04 — a following resize keeps the turn start at the top', async ({
    page,
  }) => {
    await page.setViewportSize(WIDE);
    await startNewGame(page);
    await submit(page, LONG_RESPONSE_COMMAND);
    await expectTurnStartAtTop(page);

    // No new output at either size; the anchored first line survives the
    // reflow because the response stays taller than the panel.
    const before = await stateSnapshot(page);
    await page.setViewportSize(NARROW);
    await expectTurnStartAtTop(page);

    await page.setViewportSize(WIDE);
    await expectTurnStartAtTop(page);
    expect(await stateSnapshot(page)).toEqual(before);
  });

  test('E2E-LOGSCROLL-05 / UI-LOGSCROLL-05 — resize after idle scroll-back is not yanked', async ({
    page,
  }) => {
    await page.setViewportSize(NARROW);
    await startNewGame(page);
    await submit(page, LONG_RESPONSE_COMMAND);
    await expectTurnStartAtTop(page);

    // Deliberate scroll-back, then idle.
    await scrollBack(page);
    const before = await stateSnapshot(page);
    const beforeResize = await logGeometry(page);
    expect(beforeResize.scrollTop).toBe(0);

    // Resize with no new output; scroll-back preserved, not re-anchored.
    await page.setViewportSize(WIDE);

    await expectLogSemantics(page);
    await expectOverflowing(page);
    await expect
      .poll(async () => {
        const geometry = await logGeometry(page);
        return Math.abs(geometry.distanceFromBottom);
      })
      .toBeGreaterThan(PIN_TOLERANCE_PX);
    const afterResize = await logGeometry(page);
    expect(afterResize.scrollTop).toBe(0);
    expect(await stateSnapshot(page)).toEqual(before);
  });
});
