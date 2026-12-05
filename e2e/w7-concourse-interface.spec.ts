// Durable regressions for the W7 concise-interface fixes: the `read` and
// `ask`/`tell` aliases and the Help punctuation. Each flow starts from the
// committed tutorial skip save and walks the fast path into The House of
// Wisdom, so the assertions cover the same route the playtest used.
// Matrix: W7C-01..07, W7C-10, W7C-13, W7C-14, W7C-15, W7C-26.
import path from 'node:path';
import { expect, test, type FileChooser, type Page } from 'playwright/test';
import { CONVERSATION_TOPIC_NOTE_TEXT } from '../tests/fixtures/help';
import {
  seedStorage,
  selectSavesTab,
  startNewGame,
  submit,
  transcript,
  waitForLine,
  watchConsole,
} from './helpers';

const FIXTURE = path.resolve('tests/fixtures/saves/tutorial-complete.json');
const UNKNOWN_REPLY =
  'Nothing here answers to that. Have a look around, or type help for the controls.';
const HOUSE_TITLE = 'The House of Wisdom';
const DEFAULT_LABEL = 'What is worth looking at?';
const noConsoleErrors: () => readonly string[] = () => [];

async function openImport(page: Page): Promise<FileChooser> {
  const chooser = page.waitForEvent('filechooser');
  await selectSavesTab(page);
  await page.getByRole('button', { name: 'Import', exact: true }).click();
  return chooser;
}

async function startInHouseOfWisdom(page: Page): Promise<void> {
  await startNewGame(page);
  const chooser = await openImport(page);
  await chooser.setFiles(FIXTURE);
  await expect(page.locator('.save-status')).toHaveText('Game imported.');
  await submit(page, 'north');
  await waitForLine(page, HOUSE_TITLE);
  await expect(page.locator('.score-panel')).toContainText(HOUSE_TITLE);
}

async function linesSince(page: Page, count: number): Promise<string[]> {
  const lines = await transcript(page);
  return lines.slice(count);
}

async function transcriptCount(page: Page): Promise<number> {
  const lines = await transcript(page);
  return lines.length;
}

test.describe('W7 concise interface regressions', () => {
  let errors: () => readonly string[] = noConsoleErrors;
  let warnings: string[] = [];

  test.beforeEach(async ({ page }) => {
    errors = watchConsole(page);
    warnings = [];
    page.on('console', (message) => {
      if (message.type() === 'warning') warnings.push(message.text());
    });
    await seedStorage(page, {});
  });

  test.afterEach(() => {
    expect(errors(), 'no console errors').toEqual([]);
    expect(warnings, 'no console warnings').toEqual([]);
  });

  test('W7C-READ — read treatise prints the treatise description, not the unknown reply', async ({
    page,
  }) => {
    await startInHouseOfWisdom(page);
    const before = await transcriptCount(page);

    await submit(page, 'read treatise');

    const lines = await linesSince(page, before);
    expect(lines[0]).toBe('> read treatise');
    const printed = lines.join('\n');
    expect(printed).toContain('A bound volume lies open at the lectern');
    expect(printed).toContain('al-Khwarizmi');
    expect(printed).not.toContain(UNKNOWN_REPLY);
  });

  test('W7C-ASK — ask and tell with an about clause open or continue the AI conversation', async ({
    page,
  }) => {
    await startInHouseOfWisdom(page);
    const before = await transcriptCount(page);

    await submit(page, 'ask ai about the tiles');

    const opened = await linesSince(page, before);
    expect(opened[0]).toBe('> ask ai about the tiles');
    expect(opened.join('\n')).not.toContain(UNKNOWN_REPLY);
    await expect(page.locator('.conversation-panel')).toBeVisible();
    await expect(page.locator('.conversation-options button')).toHaveCount(2);
    expect(
      await page.locator('.conversation-options button').allTextContents(),
    ).toContain(DEFAULT_LABEL);

    for (const raw of [
      'ask the ai about the water clock',
      'tell ai about the tiles',
    ]) {
      const start = await transcriptCount(page);
      await submit(page, raw);
      const lines = await linesSince(page, start);
      expect(lines[0]).toBe(`> ${raw}`);
      expect(lines.join('\n')).not.toContain(UNKNOWN_REPLY);
      await expect(page.locator('.conversation-panel')).toBeVisible();
    }

    // A resolvable item name is not an actor, so talk-to keeps the unknown
    // reply and leaves the open conversation untouched.
    const itemStart = await transcriptCount(page);
    await submit(page, 'talk-to treatise');
    const itemLines = await linesSince(page, itemStart);
    expect(itemLines[0]).toBe('> talk-to treatise');
    expect(itemLines).toContain(UNKNOWN_REPLY);
    expect(
      await page.locator('.conversation-options button').allTextContents(),
    ).toContain(DEFAULT_LABEL);
  });

  test('W7C-HELP — Help uses full stops and colons and contains no em or en dash', async ({
    page,
  }) => {
    await startInHouseOfWisdom(page);
    await page.getByRole('tab', { name: 'Help', exact: true }).click();

    const help = page.locator('#help-panel');
    await expect(help).toBeVisible();
    const text = (await help.textContent()) ?? '';
    expect(text).not.toContain('\u{2014}');
    expect(text).not.toContain('\u{2013}');
    expect(text).toContain('go <direction>. Or type a direction: ');
    expect(text).toContain(
      'answer N. Bare quiz numbers 1, 2, … are also accepted.',
    );
    // The shared fixture holds the Markdown line; the panel renders its
    // bullet as a list item, so compare the rendered sentence without it.
    expect(text).toContain(CONVERSATION_TOPIC_NOTE_TEXT.replace(/^-\s*/, ''));
  });
});
