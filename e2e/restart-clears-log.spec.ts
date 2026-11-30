// Restart transcript reset (matrix E2E-RESTART-CLEAR-01, UI-RESTART-CLEAR-01,
// UI-RESTART-CLEAR-02). The behaviour is confirmed by the slice QA report and
// the W7 arrival hall playtest finding 6: restart alone clears the transcript,
// so only the fresh initial room batch remains and the `game-over` banner, the
// typed echo and the earlier commands are gone. Authority:
// docs/developer/application-and-ui.md §4, §4.1, §6.1 and §7.1.
import { expect, test, type Page } from 'playwright/test';
import {
  readStorage,
  SAVE_KEY,
  scorePanel,
  seedStorage,
  selectSavesTab,
  START_ROOM_TITLE,
  startNewGame,
  submit,
  transcript,
  waitForLine,
  watchConsole,
} from './helpers';

const FRESH_LIVES = 3;
const FATAL_ECHO = '> ask ai no';
const LOST_LIVES = 'Lives: 0.';
const LOST_PANEL_LIVES = 'Lives: 0';
const GAME_OVER = 'Game over — lives exhausted. Final score: 0.';

const CLEARED_OF = [
  '> restart',
  '> ask ai about recycling bin',
  FATAL_ECHO,
  LOST_LIVES,
  GAME_OVER,
] as const;

interface SaveEnvelope {
  readonly version: number;
  readonly savedAt: string;
  readonly state: {
    readonly turn: number;
    readonly status: string;
    readonly player: { readonly lives: number };
    readonly progress: readonly { readonly earnedScore: number }[];
  };
}

async function savedGame(page: Page): Promise<SaveEnvelope> {
  const raw = await readStorage(page, SAVE_KEY);
  expect(raw, 'restart wrote the live save').not.toBeNull();
  return JSON.parse(raw as string) as SaveEnvelope;
}

async function logText(page: Page): Promise<string> {
  const lines = await transcript(page);
  return lines.join('\n');
}

async function reachGameOver(page: Page): Promise<void> {
  await submit(page, 'ask ai about recycling bin');
  await waitForLine(page, '> ask ai about recycling bin');
  await submit(page, 'ask ai no');
  await waitForLine(page, GAME_OVER);
  await expect(scorePanel(page)).toContainText(LOST_PANEL_LIVES);
}

async function expectClearedTranscript(page: Page): Promise<void> {
  await expect(page.locator('.output-log')).toContainText(START_ROOM_TITLE);
  const lines = await transcript(page);
  // The first rendered entry is the fresh room heading, not an echo or banner.
  expect(lines[0]).toBe(START_ROOM_TITLE);
  const text = lines.join('\n');
  for (const stale of CLEARED_OF) {
    expect(text, `${stale} is cleared by restart`).not.toContain(stale);
  }
  expect(
    lines.filter((line) => line.startsWith('> ')),
    'no command echo survives a restart',
  ).toEqual([]);
  // The initial batch ends with the exits line, so a trailing acknowledgement
  // line appended by restart would fail here.
  expect(lines.at(-1)).toMatch(/^Exits: /u);
  await expect(scorePanel(page)).toContainText('Score: 0');
  await expect(scorePanel(page)).toContainText(`Lives: ${FRESH_LIVES}`);
  const log = page.locator('.output-log');
  await expect(log).toHaveAttribute('role', 'log');
  await expect(log).toHaveAttribute('aria-live', 'polite');
}

async function expectFreshSave(page: Page): Promise<void> {
  const fresh = await savedGame(page);
  expect(fresh.version).toBe(1);
  expect(fresh.savedAt).toEqual(expect.any(String));
  expect(fresh.state.turn).toBe(0);
  expect(fresh.state.status).toBe('playing');
  expect(fresh.state.player.lives).toBe(FRESH_LIVES);
  expect(fresh.state.progress[0]?.earnedScore).toBe(0);
}

test.describe('restart clears the transcript', () => {
  let errors: () => readonly string[];

  test.beforeEach(async ({ page }) => {
    errors = watchConsole(page);
    await seedStorage(page, {});
  });

  test.afterEach(() => {
    expect(errors(), 'no console errors during the flow').toEqual([]);
  });

  test('E2E-RESTART-CLEAR-01 — restart clears the transcript and the game over banner', async ({
    page,
  }) => {
    await startNewGame(page);
    await reachGameOver(page);

    await submit(page, 'restart');
    await expectClearedTranscript(page);
    await expectFreshSave(page);

    // Reload and Continue render the fresh batch again without the ending.
    await page.reload();
    await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled();
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.locator('.workspace')).toBeVisible();
    await expect(page.locator('.output-log')).toContainText(START_ROOM_TITLE);
    const continued = await logText(page);
    for (const stale of CLEARED_OF) {
      expect(
        continued,
        `${stale} is not re-emitted after Continue`,
      ).not.toContain(stale);
    }
    const continuedLines = await transcript(page);
    expect(
      continuedLines.filter((line) => line.startsWith('> ')),
      'Continue restores the batch without replaying commands',
    ).toEqual([]);
    await expect(scorePanel(page)).toContainText('Score: 0');
    await expect(scorePanel(page)).toContainText(`Lives: ${FRESH_LIVES}`);
  });

  test('UI-RESTART-CLEAR-01 — typed restart from a playing session leaves only the arrival batch', async ({
    page,
  }) => {
    await startNewGame(page);
    for (const command of ['look', 'examine ai', 'inventory', 'score']) {
      await submit(page, command);
      await waitForLine(page, `> ${command}`);
    }
    await expect(page.locator('.output-log')).toContainText('> score');

    await submit(page, 'restart');
    await expectClearedTranscript(page);
    const text = await logText(page);
    for (const command of [
      '> look',
      '> examine ai',
      '> inventory',
      '> score',
    ]) {
      expect(text, `${command} is cleared by restart`).not.toContain(command);
    }
    await expectFreshSave(page);
  });

  test('UI-RESTART-CLEAR-02 — the Restart button clears the transcript without a typed echo', async ({
    page,
  }) => {
    await startNewGame(page);
    await reachGameOver(page);
    await expect(page.locator('.output-log')).toContainText(FATAL_ECHO);

    await selectSavesTab(page);
    await page.getByRole('button', { name: 'Restart', exact: true }).click();
    await expectClearedTranscript(page);
    await expectFreshSave(page);
  });
});
