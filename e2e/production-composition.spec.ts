// UI-BOOT-18 — browser verification of the production composition root.
// These tests drive the shipped app only: no `check`, `dispatch`, `react`,
// `score` or `session` seam is injected, and every command is typed into the
// real Terminal. The crafted save below travels through the ordinary Import
// button; it is a fixture for state, never a replacement for phase 4.
import { expect, test } from 'playwright/test';
import {
  scorePanel,
  seedStorage,
  START_ROOM_TITLE,
  startNewGame,
  submit,
  transcript,
  watchConsole,
} from './helpers';

const noConsoleErrors: () => readonly string[] = () => [];

function occurrences(lines: readonly string[], needle: string): number {
  return lines.filter((line) => line === needle).length;
}

test.describe('production composition through the real browser', () => {
  let errors: () => readonly string[] = noConsoleErrors;

  test.beforeEach(async ({ page }) => {
    errors = watchConsole(page);
    await seedStorage(page, {});
  });

  test.afterEach(() => {
    expect(errors(), 'no console errors').toEqual([]);
  });

  test('E2E-BOOT-19 — a typed command resolves, checks, dispatches and runs phase 4', async ({
    page,
  }) => {
    await startNewGame(page);

    const before = await transcript(page);
    expect(before.length).toBeGreaterThan(0);
    expect(before.join('\n')).toContain('Exits:');

    await submit(page, 'look');

    const lines = await transcript(page);
    const echo = '> look';
    expect(occurrences(lines, echo)).toBe(1);
    const echoAt = lines.indexOf(echo);
    expect(
      lines
        .slice(echoAt + 1)
        .join('\n')
        .trim().length,
    ).toBeGreaterThan(0);
    // The room description is produced by the verb handler, not by the echo.
    expect(lines.slice(echoAt + 1).join('\n')).toContain(START_ROOM_TITLE);
    await expect(scorePanel(page)).toBeVisible();
    await expect(scorePanel(page)).toContainText('Total score:');
  });

  test('E2E-BOOT-20 — consecutive ordinary commands yield one coherent batch each', async ({
    page,
  }) => {
    await startNewGame(page);

    const initialLines = await transcript(page);
    let previousCount = initialLines.length;
    for (const command of ['look', 'inventory', 'score', 'help']) {
      await submit(page, command);
      const lines = await transcript(page);
      const echo = `> ${command}`;
      expect(occurrences(lines, echo)).toBe(1);
      const echoAt = lines.indexOf(echo);
      expect(
        lines
          .slice(echoAt + 1)
          .join('\n')
          .trim().length,
      ).toBeGreaterThan(0);
      // Nothing from an earlier batch is replayed on a later turn.
      expect(lines.length).toBeGreaterThan(previousCount);
      previousCount = lines.length;
    }
    await expect(scorePanel(page)).toContainText('Lives:');
  });
});
