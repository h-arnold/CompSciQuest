// Import transcript replacement: one restored room and one notice.
// Matrix: I-01.
import path from 'node:path';
import { expect, test, type FileChooser, type Page } from 'playwright/test';
import {
  scorePanel,
  seedStorage,
  selectSavesTab,
  startNewGame,
  submit,
  transcript,
  watchConsole,
} from './helpers';

const FIXTURE = path.resolve('tests/fixtures/saves/tutorial-complete.json');
const INVALID_JSON = '{ this is not valid JSON';
const noConsoleErrors: () => readonly string[] = () => [];

const NOTICE = 'Game imported.';
const FAILURE = 'That save could not be imported.';
const INVALID_STATUS = 'That save file is not valid JSON.';
const HUB_TITLE = 'The Network Hub';
const HUB_DESCRIPTION = 'Around you, brass sockets crowd the hub';
const ARRIVAL_TITLE = 'The Arrival Bay';
// Matches both the arrival room description and the attendance-record examine
// message, so the assertions below stay phrase-based rather than line-exact.
const ARRIVAL_DESCRIPTION = 'The attendance record lies open';

async function openImport(page: Page): Promise<FileChooser> {
  const chooser = page.waitForEvent('filechooser');
  await selectSavesTab(page);
  await page.getByRole('button', { name: 'Import' }).click();
  return chooser;
}

async function importFixture(page: Page): Promise<void> {
  const chooser = await openImport(page);
  await chooser.setFiles(FIXTURE);
}

async function importInvalid(page: Page): Promise<void> {
  const chooser = await openImport(page);
  await chooser.setFiles({
    name: 'invalid.json',
    mimeType: 'application/json',
    buffer: Buffer.from(INVALID_JSON),
  });
}

// Immediately after an import the log must hold one restored room and one
// notice, with no arrival text left above them.
async function expectRestoredHub(page: Page): Promise<void> {
  // Poll the transcript: the status may already read "Game imported." from a
  // prior import, so it cannot be used to wait for this import to settle.
  await expect
    .poll(async () => {
      const lines = await transcript(page);
      return {
        notices: lines.filter((line) => line.trim() === NOTICE).length,
        titles: lines.filter((line) => line.includes(HUB_TITLE)).length,
        descriptions: lines.filter((line) => line.includes(HUB_DESCRIPTION))
          .length,
        arrival: lines.some(
          (line) =>
            line.includes(ARRIVAL_TITLE) || line.includes(ARRIVAL_DESCRIPTION),
        ),
      };
    })
    .toEqual({
      notices: 1,
      titles: 1,
      descriptions: 1,
      arrival: false,
    });
  await expect(scorePanel(page)).toContainText(HUB_TITLE);
}

// A typed look legitimately adds a second description block. What must stay
// true afterwards is one notice, no stale arrival text and the restored room
// in the sidebar.
async function expectNoStaleArrival(page: Page): Promise<void> {
  const lines = await transcript(page);
  expect(lines.filter((line) => line.trim() === NOTICE)).toHaveLength(1);
  expect(lines.some((line) => line.includes(ARRIVAL_TITLE))).toBe(false);
  expect(lines.some((line) => line.includes(ARRIVAL_DESCRIPTION))).toBe(false);
  await expect(scorePanel(page)).toContainText(HUB_TITLE);
}

test.describe('import transcript', () => {
  let errors: () => readonly string[] = noConsoleErrors;

  test.beforeEach(async ({ page }) => {
    errors = watchConsole(page);
    await seedStorage(page, {});
  });

  test.afterEach(() => {
    expect(errors(), 'no console errors').toEqual([]);
  });

  test('I-01 — importing the tutorial save leaves the restored hub as the only room and one notice', async ({
    page,
  }) => {
    await startNewGame(page);

    const arrival = await transcript(page);
    expect(arrival.some((line) => line.includes(ARRIVAL_TITLE))).toBe(true);
    expect(arrival.some((line) => line.includes(ARRIVAL_DESCRIPTION))).toBe(
      true,
    );

    await importFixture(page);

    await expect(page.locator('.save-status')).toHaveText(NOTICE);
    await expectRestoredHub(page);

    await submit(page, 'look');
    const lines = await transcript(page);
    expect(lines).toContain('> look');
    expect(lines.filter((line) => line.includes(HUB_DESCRIPTION))).toHaveLength(
      2,
    );
    await expectNoStaleArrival(page);
  });

  test('I-01 — a second import leaves one notice and one room description', async ({
    page,
  }) => {
    await startNewGame(page);
    await importFixture(page);
    await expect(page.locator('.save-status')).toHaveText(NOTICE);
    await expectRestoredHub(page);

    // The prior transcript has grown with a typed echo and a repeated room
    // description. A second import must clear both rather than accumulate them.
    await submit(page, 'look');
    expect(await transcript(page)).toContain('> look');

    await importFixture(page);

    await expect(page.locator('.save-status')).toHaveText(NOTICE);
    await expectRestoredHub(page);
    expect(await transcript(page)).not.toContain('> look');
  });

  test('I-01 — a failed import keeps the prior transcript and adds one failure notice', async ({
    page,
  }) => {
    await startNewGame(page);
    await submit(page, 'look');
    const before = await transcript(page);
    expect(before.some((line) => line.includes(ARRIVAL_TITLE))).toBe(true);

    await importInvalid(page);

    await expect(page.locator('.save-status')).toHaveText(INVALID_STATUS);
    const after = await transcript(page);
    expect(after.slice(0, before.length)).toEqual(before);
    expect(after.filter((line) => line.trim() === FAILURE)).toHaveLength(1);
    expect(after.filter((line) => line.trim() === NOTICE)).toHaveLength(0);
  });
});
