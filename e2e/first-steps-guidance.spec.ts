// Step-10 E2E pins for first-steps guidance surfaces, codified from the
// fs10 playtest sequences S1-S65 (playtest report in
// .opencode/scratchpad/slices/fs10-playtest/) after the fs8 playtest fixes.
// Minimal stable subset per testing.md §Sequencing: one browser contract per
// surface, state transitions and rendered contracts only, no full replay.
// Matrix: FS5-01 (rendered), FS6-01, FS7-11 (rendered part; both-theme
// and CSS-flex clauses stay with Browser QA), FS7-12, FS8-03, FS8-10/29
// (rendered legs), FS8-35, FS8-36, FS8-37, FS8-38, FS8-41, FS8-42,
// FS8-43, FS8-44, FS8-46, FS8-47, FS8-50, FS8-51 (narrow leg; wide leg
// and focus treatment stay with Browser QA).
import { expect, test, type Page } from 'playwright/test';
import {
  authoredQuizQuestionIds,
  CHROME_HINT,
  clickEnterButton,
  commandInput,
  commandReferenceCodes,
  commandReferenceEntry,
  commandReferencePanel,
  displayedCorrectAnswer,
  linesSince,
  readStorage,
  SAVE_KEY,
  SAVED_AT,
  seedStorage,
  START_ROOM_TITLE,
  selectGameTab,
  selectTab,
  startNewGame,
  submit,
  transcript,
  transcriptCount,
  waitForLine,
  watchConsole,
} from './helpers';

const ORIENTATION_QUIZ_ID = 'quiz-assistance-orientation';

const noConsoleErrors: () => readonly string[] = () => [];

// The live New Game save supplies a complete reference-valid v1 state; the
// orientation quiz is activated on it exactly as in the FS8 QA seed method
// (activeQuizId plus the authored questionIds), then entered via Continue.
async function seedOrientationQuiz(page: Page): Promise<void> {
  const questionIds = authoredQuizQuestionIds(ORIENTATION_QUIZ_ID);
  await startNewGame(page);
  await submit(page, 'save');
  const raw = await readStorage(page, SAVE_KEY);
  if (raw === null) throw new Error('New Game did not write a live save');
  const envelope = JSON.parse(raw) as {
    state: {
      quiz: {
        activeQuizId?: string;
        questionIds: string[];
        index: number;
        correctCount: number;
        answers: number[];
      };
      quizAttempts: Record<string, number>;
    };
  };
  envelope.state.quiz = {
    activeQuizId: ORIENTATION_QUIZ_ID,
    questionIds,
    index: 0,
    correctCount: 0,
    answers: [],
  };
  envelope.state.quizAttempts = { [ORIENTATION_QUIZ_ID]: 1 };
  await seedStorage(page, {
    save: JSON.stringify({
      version: 1,
      savedAt: SAVED_AT,
      state: envelope.state,
    }),
  });
  await page.goto('./');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.locator('.workspace')).toBeVisible();
  await expect(page.locator('.quiz-panel')).toBeVisible();
}

test.describe('first-steps guidance surfaces', () => {
  let errors: () => readonly string[] = noConsoleErrors;

  test.beforeEach(async ({ page }) => {
    errors = watchConsole(page);
    await seedStorage(page, {});
  });

  test.afterEach(() => {
    expect(errors(), 'no console errors').toEqual([]);
  });

  test('FS8-35/41/42/43/44 FS8-46 FS7-11-rendered-part FS7-12-rendered-part FS5-01-rendered — Arrival sidebar click-fill, then Enter button opens the conversation with no bracketed prompt', async ({
    page,
  }) => {
    await startNewGame(page);
    const panel = commandReferencePanel(page);
    await expect(panel).toBeVisible();

    // FS8-35/42: single panel in the aside below the score panel, labelled
    // region with the Commands heading.
    await expect(panel).toHaveAttribute('role', 'region');
    await expect(panel).toHaveAttribute(
      'aria-labelledby',
      'command-reference-heading',
    );
    await expect(panel.locator('h2')).toHaveText('Commands');
    await expect(panel.locator('h2')).toBeVisible();
    // FS8-43: neither the panel nor any descendant carries aria-live, so
    // list changes during play do not announce.
    expect(await panel.getAttribute('aria-live')).toBeNull();
    await expect(panel.locator('[aria-live]')).toHaveCount(0);
    const placement = await panel.evaluate((element) => {
      const aside = element.closest('aside');
      const score = aside?.querySelector('.score-panel');
      return {
        inAside: aside !== null,
        scoreBeforePanel:
          score !== null &&
          score !== undefined &&
          Boolean(
            score.compareDocumentPosition(element) &
            Node.DOCUMENT_POSITION_FOLLOWING,
          ),
      };
    });
    expect(placement.inAside).toBe(true);
    expect(placement.scoreBeforePanel).toBe(true);

    // FS8-41/44 rendered structure: one button per entry, each carrying only
    // its command in <code>. Bullets, descriptions, group headings and the
    // truncation note are no longer rendered in the sidebar.
    const buttons = panel.locator('button');
    const entryCount = await buttons.count();
    expect(entryCount).toBeGreaterThan(0);
    await expect(panel.locator('ul, li, p, h3')).toHaveCount(0);
    expect(await panel.textContent()).not.toContain('Type help for more.');
    for (let index = 0; index < entryCount; index += 1) {
      const button = buttons.nth(index);
      await expect(button).toHaveAttribute('type', 'button');
      await expect(button.locator('code')).toHaveCount(1);
      const buttonText = await button.textContent();
      const codeText = await button.locator('code').textContent();
      const code = (codeText ?? '').trim();
      expect((buttonText ?? '').trim()).toBe(code);
    }

    // FS7-11: the Enter button sits inside .terminal after the input and
    // starts disabled on the empty input (playtest S1).
    const enter = page.getByRole('button', { name: 'Enter', exact: true });
    await expect(enter).toBeVisible();
    await expect(enter).toHaveAttribute('type', 'button');
    await expect(enter).toHaveClass(/terminal-enter/u);
    await expect(enter).toBeDisabled();
    const terminalOrder = await enter.evaluate((element) => {
      const terminal = element.closest('.terminal');
      const input = terminal?.querySelector('input');
      return {
        inTerminal: terminal !== null,
        afterInput:
          input !== null &&
          input !== undefined &&
          Boolean(
            input.compareDocumentPosition(element) &
            Node.DOCUMENT_POSITION_FOLLOWING,
          ),
      };
    });
    expect(terminalOrder.inTerminal).toBe(true);
    expect(terminalOrder.afterInput).toBe(true);

    // Sidebar click-to-fill at Arrival (S3): fills and focuses, submits
    // nothing, transcript unchanged.
    await expect
      .poll(() => commandReferenceCodes(page))
      .toContain('talk-to ai');
    const before = await transcriptCount(page);
    const talkEntry = await commandReferenceEntry(page, 'talk-to ai');
    await talkEntry.click();
    await expect(commandInput(page)).toHaveValue('talk-to ai');
    await expect(commandInput(page)).toBeFocused();
    await expect(enter).toBeEnabled();
    expect(await transcriptCount(page)).toBe(before);

    // Enter BUTTON submit (S4, FS7-12): same echo seam as a typed Enter.
    await clickEnterButton(page);
    await waitForLine(page, '> talk-to ai');
    const conversation = page.locator('.conversation-panel');
    await expect(conversation).toBeVisible();
    await expect(conversation).toContainText('Talking with the AI.');
    await expect(
      page.getByRole('button', { name: 'Why am I here?', exact: true }),
    ).toBeVisible();
    await expect(conversation.locator('p').last()).toHaveText(CHROME_HINT);

    // FS8-46 (S6/S8): in conversation the sidebar `bye` entry click-fills
    // like any other entry — the conversation stays open and nothing is
    // submitted until the player submits the fill.
    const beforeBye = await transcriptCount(page);
    const byeEntry = await commandReferenceEntry(page, 'bye');
    await byeEntry.click();
    await expect(commandInput(page)).toHaveValue('bye');
    await expect(commandInput(page)).toBeFocused();
    await expect(enter).toBeEnabled();
    await expect(conversation).toBeVisible();
    expect(await transcriptCount(page)).toBe(beforeBye);
    await commandInput(page).fill('');
    await expect(enter).toBeDisabled();

    // FS5-01 rendered pin (S5/S65): no bracketed prompt line anywhere in
    // the log, and the chrome hint never reaches the transcript.
    const lines = await transcript(page);
    expect(lines.join('\n')).not.toContain(CHROME_HINT);
    expect(lines.some((line) => line.includes('[') || line.includes(']'))).toBe(
      false,
    );
  });

  test('FS7-12-rendered — restart via the Enter button returns a fresh Arrival', async ({
    page,
  }) => {
    await startNewGame(page);
    await submit(page, 'east');
    await waitForLine(page, '> east');
    await commandInput(page).fill('restart');
    await expect(
      page.getByRole('button', { name: 'Enter', exact: true }),
    ).toBeEnabled();
    await clickEnterButton(page);
    // Restart is a meta command on the same button seam (FS7-12): it
    // clears the transcript, so the fresh room line is the first line.
    await expect
      .poll(async () => {
        const lines = await transcript(page);
        return lines[0] ?? '';
      })
      .toContain(START_ROOM_TITLE);
    await expect
      .poll(() => commandReferenceCodes(page))
      .toContain('talk-to ai');
    const codes = await commandReferenceCodes(page);
    expect(codes).not.toContain('talk-to custodian');
  });

  test('FS6-01 FS8-50 — menu click direct-submits its index, returns focus to the input, and shows the chrome hint', async ({
    page,
  }) => {
    await startNewGame(page);
    await submit(page, 'talk-to ai');
    await waitForLine(page, '> talk-to ai');

    const conversation = page.locator('.conversation-panel');
    await expect(conversation).toBeVisible();
    // FS6-01: the hint is one paragraph after the options, inside the
    // panel and outside the list.
    await expect(conversation.locator('p').last()).toHaveText(CHROME_HINT);
    await expect(conversation.locator('ol')).not.toContainText(CHROME_HINT);
    const transcriptLines = await transcript(page);
    expect(transcriptLines.join('\n')).not.toContain(CHROME_HINT);

    // Derive the printed index from the rendered order (S4/S7: the
    // "Why am I here?" pick echoes > 1 and loses that line).
    const labels = await page
      .locator('.conversation-options button')
      .allTextContents();
    const at = labels.indexOf('Why am I here?');
    expect(at).toBeGreaterThanOrEqual(0);
    const before = await transcriptCount(page);
    await page
      .getByRole('button', { name: 'Why am I here?', exact: true })
      .click();

    const lines = await linesSince(page, before);
    expect(lines[0]).toBe(`> ${at + 1}`);
    expect(lines.length).toBeGreaterThan(1);
    await expect(
      page.getByRole('button', { name: 'Why am I here?', exact: true }),
    ).toHaveCount(0);
    await expect(page.locator('.conversation-options button')).toHaveCount(
      labels.length - 1,
    );
    // FS8-50 focus return (playtest Finding 2, fixed in fs8-playtest-fixes):
    // after a menu click the command input owns focus again.
    await expect(commandInput(page)).toBeFocused();
    expect(lines.some((line) => line.includes('[') || line.includes(']'))).toBe(
      false,
    );
  });

  test('FS8-29-rendered FS8-10-rendered-legs — guided cabinet sequence: open after unlock, close after open', async ({
    page,
  }) => {
    await startNewGame(page);
    await submit(page, 'south');
    await waitForLine(page, 'Intake Bay');
    await submit(page, 'east');
    await waitForLine(page, 'Demonstration Ward');
    await submit(page, 'examine cat');
    await waitForLine(page, '> examine cat');
    await submit(page, 'take hat');
    await waitForLine(page, '> take hat');
    await submit(page, 'put hat on cat');
    await waitForLine(page, '> put hat on cat');
    await submit(page, 'take practice key');
    await waitForLine(page, '> take practice key');
    await submit(page, 'unlock practice key with practice cabinet');
    await waitForLine(page, '> unlock practice key with practice cabinet');

    // Finding 1 regression (FS8-29 priority revision): after the unlock
    // the sidebar must offer the guided `open practice cabinet` within
    // the six-entry cap.
    await expect
      .poll(() => commandReferenceCodes(page), {
        message: 'sidebar offers open practice cabinet after unlock',
      })
      .toContain('open practice cabinet');

    const before = await transcriptCount(page);
    const openEntry = await commandReferenceEntry(
      page,
      'open practice cabinet',
    );
    await openEntry.click();
    await expect(commandInput(page)).toHaveValue('open practice cabinet');
    await expect(commandInput(page)).toBeFocused();
    expect(await transcriptCount(page)).toBe(before);

    await clickEnterButton(page);
    await waitForLine(page, 'You open it.');

    await expect
      .poll(() => commandReferenceCodes(page), {
        message: 'sidebar offers close practice cabinet after opening',
      })
      .toContain('close practice cabinet');
  });

  test('FS8-03 FS8-47 — orientation quiz sidebar shows only answer forms; click-fill consumes nothing, then a derived typed answer advances', async ({
    page,
  }) => {
    await seedOrientationQuiz(page);

    // FS8-03 rendered: Talking only, exactly the two answer forms.
    await expect
      .poll(() => commandReferenceCodes(page))
      .toEqual(expect.arrayContaining(['1-4', 'answer <n>']));
    expect(await commandReferenceCodes(page)).toHaveLength(2);
    await expect(page.locator('.quiz-panel')).toContainText('Question 1 of 4');

    // FS8-47 (S49/S50): each entry click-fills its literal form and
    // focuses, but consumes no answer (log and question unchanged).
    for (const form of ['answer <n>', '1-4']) {
      const before = await transcriptCount(page);
      const formEntry = await commandReferenceEntry(page, form);
      await formEntry.click();
      await expect(commandInput(page)).toHaveValue(form);
      await expect(commandInput(page)).toBeFocused();
      expect(await transcriptCount(page)).toBe(before);
      await expect(page.locator('.quiz-panel')).toContainText(
        'Question 1 of 4',
      );
    }

    // Typed `answer <n>` with the number derived from the displayed
    // prompt (S51 form): evaluated, and the quiz advances.
    const correct = await displayedCorrectAnswer(page, ORIENTATION_QUIZ_ID);
    const beforeAnswer = await transcriptCount(page);
    await submit(page, `answer ${correct}`);
    const lines = await linesSince(page, beforeAnswer);
    expect(lines[0]).toBe(`> answer ${correct}`);
    expect(lines.join('\n')).toContain('Correct.');
    await expect(page.locator('.quiz-panel')).toContainText('Question 2 of 4');
    const codesAfter = await commandReferenceCodes(page);
    expect(codesAfter.toSorted((a, b) => a.localeCompare(b))).toEqual([
      '1-4',
      'answer <n>',
    ]);
  });

  test('FS8-36 FS8-37 — Help tab hides the panel, Saves tab hides it behind the save controls, Game tab restores it', async ({
    page,
  }) => {
    await startNewGame(page);
    const panel = commandReferencePanel(page);
    await expect(panel).toBeVisible();
    const codesBefore = await commandReferenceCodes(page);
    expect(codesBefore.length).toBeGreaterThan(0);

    await selectTab(page, 'Help');
    await expect(panel).toBeHidden();
    await expect(panel.locator('h2')).toBeHidden();

    await selectTab(page, 'Saves');
    await expect(panel).toBeHidden();
    await expect(page.locator('#saves-panel .save-controls')).toBeVisible();

    await selectGameTab(page);
    await expect(panel).toBeVisible();
    expect(await commandReferenceCodes(page)).toEqual(codesBefore);
  });

  test('FS8-38-rendered FS8-51-narrow-leg — narrow viewport: panel follows the terminal, an entry click fills, and panel entries stay Tab-reachable', async ({
    page,
  }) => {
    await startNewGame(page);
    await page.setViewportSize({ width: 420, height: 900 });

    const panel = commandReferencePanel(page);
    await expect(panel).toBeVisible();
    const terminal = page.locator('.terminal');
    await expect(terminal).toBeVisible();

    const placement = await panel.evaluate((element) => {
      const terminalElement = document.querySelector('.terminal');
      return {
        inMain: element.closest('main') !== null,
        afterTerminal:
          terminalElement !== null &&
          Boolean(
            terminalElement.compareDocumentPosition(element) &
            Node.DOCUMENT_POSITION_FOLLOWING,
          ),
      };
    });
    expect(placement.inMain).toBe(true);
    expect(placement.afterTerminal).toBe(true);

    const panelBox = await panel.boundingBox();
    const terminalBox = await terminal.boundingBox();
    if (panelBox === null || terminalBox === null)
      throw new Error('Panel or terminal has no layout box');
    // Panel top at or below the terminal bottom (playtest S59), allowing
    // one pixel for sub-pixel rounding.
    expect(panelBox.y).toBeGreaterThanOrEqual(
      terminalBox.y + terminalBox.height - 1,
    );

    // Click-to-fill still works narrow (S60).
    const before = await transcriptCount(page);
    const entry = await commandReferenceEntry(page, 'talk-to ai');
    await entry.click();
    await expect(commandInput(page)).toHaveValue('talk-to ai');
    await expect(commandInput(page)).toBeFocused();
    expect(await transcriptCount(page)).toBe(before);

    // FS8-51 narrow: Tab from the input reaches the first panel entry in
    // DOM order (past the now-enabled Enter button) rather than assuming
    // a fixed tab count.
    let hasReachedEntry = false;
    for (let tab = 0; !hasReachedEntry && tab < 12; tab += 1) {
      await page.keyboard.press('Tab');
      hasReachedEntry = await entry.evaluate(
        (element) => element === document.activeElement,
      );
    }
    expect(hasReachedEntry, 'first panel entry reachable by Tab at 420px').toBe(
      true,
    );

    // FS8-38 return leg: back at a wide viewport the same panel mounts
    // in the aside again and stays visible with its entries.
    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(panel).toBeVisible();
    const backInAside = await panel.evaluate(
      (element) => element.closest('aside') !== null,
    );
    expect(backInAside).toBe(true);
    await expect
      .poll(() => commandReferenceCodes(page))
      .toContain('talk-to ai');
  });
});
