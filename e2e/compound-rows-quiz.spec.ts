// E2E-65-01 — browser contract for the quiz helper derivation on a
// table-first prompt in shuffled attempt order (application-and-ui.md
// §7.1/§7.2). The panel is rendered by the real app from a live-save-derived
// seed: the game's own New Game save is taken in-page, only its quiz block
// is replaced with a real attempt state whose questionIds are the authored
// IDs reordered with q-compound-02 first (the order a runtime shuffle
// produces), then the save is restored through Continue. No catalogue data
// is invented and no committed fixture is used. Minimal stable subset:
// the rendered table shape, the direct derived answer, and completion of
// the attempt through the submit loop.
import { expect, test, type Page } from 'playwright/test';
import { SAVE_KEY } from '../src/application/SaveManager';
import {
  authoredQuizQuestionIds,
  displayedCorrectAnswer,
  passAuthoredQuiz,
  readStorage,
  SAVED_AT,
  seedStorage,
  startNewGame,
  submit,
  watchConsole,
} from './helpers';

const COMPOUND_QUIZ_ID = 'quiz-compound-rows';
const TABLE_FIRST_QUESTION_ID = 'q-compound-02';

const noConsoleErrors: () => readonly string[] = () => [];

async function seedCompoundQuiz(page: Page): Promise<void> {
  const authored = authoredQuizQuestionIds(COMPOUND_QUIZ_ID);
  const questionIds = [
    TABLE_FIRST_QUESTION_ID,
    ...authored.filter((id) => id !== TABLE_FIRST_QUESTION_ID),
  ];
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
    activeQuizId: COMPOUND_QUIZ_ID,
    questionIds,
    index: 0,
    correctCount: 0,
    answers: [],
  };
  envelope.state.quizAttempts = { [COMPOUND_QUIZ_ID]: 1 };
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

test.describe('compound rows quiz panel', () => {
  let errors: () => readonly string[] = noConsoleErrors;

  test.beforeEach(async ({ page }) => {
    errors = watchConsole(page);
    await seedStorage(page, {});
  });

  test.afterEach(() => {
    expect(errors(), 'no console errors').toEqual([]);
  });

  test('E2E-65-01 — table-first prompt derives answer 2 and the shuffled attempt passes', async ({
    page,
  }) => {
    await seedCompoundQuiz(page);

    const panel = page.locator('.quiz-panel');
    await expect(panel).toBeVisible();
    const table = panel.locator('div.table-scroll table');
    await expect(table).toBeVisible();
    await expect(table).toHaveCount(1);

    const panelText = (await panel.textContent()) ?? '';
    expect(panelText).not.toContain('| ---');
    expect(panelText).not.toContain('| A |');
    await expect(panel).toContainText('Question 1 of 4');

    // q-compound-02: correct option text `1` (index 1) displayed as `2. 1`,
    // although the first prompt block is the table wrapper.
    expect(await displayedCorrectAnswer(page, COMPOUND_QUIZ_ID)).toBe(2);

    await passAuthoredQuiz(page, COMPOUND_QUIZ_ID);
    await expect(panel).toBeHidden();
  });
});
