// Read-aloud browser contracts: the minimal stable subset named in
// docs/feature-plans/read-aloud.md, "Testing". Speech is stubbed before the
// app loads (e2e/read-aloud-helpers.ts); no source file is edited and no
// generated content ID is pinned.
import { expect, test, type Page } from 'playwright/test';
import { AUTO_READ_KEY } from '../src/ui/readAloud/ReadAloud';
import {
  autoReadToggle,
  emitBoundary,
  endUtterance,
  highlightedText,
  installSpeechStub,
  installUnsupportedSpeech,
  playButton,
  resetStub,
  spokenTexts,
  stubState,
  toolbar,
} from './read-aloud-helpers';
import {
  readStorage,
  seedStorage,
  START_ROOM_TITLE,
  startNewGame,
  submit,
  transcript,
  waitForLine,
  watchConsole,
} from './helpers';

const noConsoleErrors: () => readonly string[] = () => [];

async function spokenCount(page: Page): Promise<number> {
  const texts = await spokenTexts(page);
  return texts.length;
}

// The documented word derivation (read-aloud.md, "Text indexing and word
// highlighting"): skip whitespace, then scan to the next whitespace. The spec
// derives the expected word from the stub's own spoken text rather than
// pinning a position in generated copy.
function wordAt(text: string, offset: number): string {
  let start = offset;
  while (start < text.length && /\s/u.test(text[start] ?? '')) start += 1;
  let end = start;
  while (end < text.length && !/\s/u.test(text[end] ?? '')) end += 1;
  return text.slice(start, end);
}

test.describe('read aloud', () => {
  let errors: () => readonly string[] = noConsoleErrors;

  test.beforeEach(async ({ page }) => {
    errors = watchConsole(page);
    await seedStorage(page, {});
    await installSpeechStub(page);
  });

  test.afterEach(() => {
    expect(errors(), 'no console errors during read-aloud flows').toEqual([]);
  });

  test('play reads the latest turn and a second press stops it', async ({
    page,
  }) => {
    await startNewGame(page);
    await submit(page, 'score');
    const lines = await transcript(page);
    const latest = lines.at(-1) ?? '';
    expect(latest.length).toBeGreaterThan(0);

    await resetStub(page);
    await playButton(page).click();
    expect(await spokenTexts(page)).toEqual([latest]);
    await expect(playButton(page)).toHaveAttribute(
      'aria-label',
      'Stop reading aloud',
    );

    await playButton(page).click();
    await expect(playButton(page)).toHaveAttribute(
      'aria-label',
      'Read last response aloud',
    );
    const state = await stubState(page);
    expect(state.cancelCalls).toBeGreaterThanOrEqual(2);
  });

  test('auto-read persists across reload and reads only ordinary commands', async ({
    page,
  }) => {
    await startNewGame(page);
    await autoReadToggle(page).click();
    await expect(autoReadToggle(page)).toHaveAttribute('aria-pressed', 'true');
    expect(await readStorage(page, AUTO_READ_KEY)).toBe('on');

    await resetStub(page);
    await submit(page, 'score');
    expect(await spokenCount(page)).toBe(1);

    // A meta action is never auto-read.
    await submit(page, 'save');
    expect(await spokenCount(page)).toBe(1);

    await page.reload();
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.locator('.workspace')).toBeVisible();
    await expect(autoReadToggle(page)).toHaveAttribute('aria-pressed', 'true');
    // The opening batch after the title screen never auto-plays.
    expect(await spokenTexts(page)).toEqual([]);

    await submit(page, 'look');
    expect(await spokenCount(page)).toBe(1);
  });

  test('Save cancels speech and is not auto-read', async ({ page }) => {
    await startNewGame(page);
    await autoReadToggle(page).click();
    await resetStub(page);
    await submit(page, 'look');
    expect(await spokenCount(page)).toBe(1);

    const before = await stubState(page);
    await submit(page, 'save');
    const after = await stubState(page);

    expect(after.utteranceCount).toBe(before.utteranceCount);
    expect(after.cancelCalls).toBeGreaterThan(before.cancelCalls);
    await expect(playButton(page)).toHaveAttribute(
      'aria-label',
      'Read last response aloud',
    );
    await waitForLine(page, '> save');
  });

  test('a block boundary in a multi-paragraph turn highlights the next word', async ({
    page,
  }) => {
    await startNewGame(page);
    await resetStub(page);
    await playButton(page).click();

    const [text = ''] = await spokenTexts(page);
    expect(text).toContain(START_ROOM_TITLE);
    const newline = text.indexOf('\n');
    expect(newline).toBeGreaterThan(0);

    await emitBoundary(page, 0, newline);
    expect(await highlightedText(page)).toBe(wordAt(text, newline));
  });

  test('a list boundary highlights the next list item word', async ({
    page,
  }) => {
    await startNewGame(page);
    await submit(page, 'help');
    // Scope to the help turn: the opening room entry has its own list items.
    const itemText = (
      (await page
        .locator('.output-log > div')
        .last()
        .locator('li')
        .first()
        .textContent()) ?? ''
    ).trim();
    expect(itemText.length).toBeGreaterThan(0);

    await resetStub(page);
    await playButton(page).click();

    // Advance through the utterance chain until the item appears after a
    // separator, so the boundary tested is the one before the list item.
    let chunk = -1;
    let offset = -1;
    for (let step = 0; step < 12 && chunk < 0; step += 1) {
      const texts = await spokenTexts(page);
      const found = texts.findIndex((entry) => entry.indexOf(itemText) > 0);
      if (found !== -1) {
        chunk = found;
        offset = (texts[found] ?? '').indexOf(itemText);
        break;
      }
      await endUtterance(page, texts.length - 1);
    }
    expect(chunk).toBeGreaterThanOrEqual(0);

    await emitBoundary(page, chunk, offset - 1);
    expect(await highlightedText(page)).toBe(wordAt(itemText, 0));
  });

  test('a boundary in the second utterance highlights the right word', async ({
    page,
  }) => {
    await startNewGame(page);
    await submit(page, 'help');
    await resetStub(page);
    await playButton(page).click();
    expect(await spokenCount(page)).toBe(1);

    await endUtterance(page, 0);
    const texts = await spokenTexts(page);
    expect(texts.length).toBe(2);
    const second = texts[1] ?? '';
    expect(second.length).toBeGreaterThan(4);

    await emitBoundary(page, 1, 2);
    expect(await highlightedText(page)).toBe(wordAt(second, 2));
  });

  test('the toolbar is hidden when speech synthesis is unavailable', async ({
    page,
  }) => {
    await installUnsupportedSpeech(page);
    await startNewGame(page);

    await expect(toolbar(page)).toBeHidden();
    await expect(page.locator('.workspace')).toBeVisible();
    const lines = await transcript(page);
    expect(lines.length).toBeGreaterThan(0);
  });
});
