// Browser verification for ENG24-FRESHSTART-01 and the settled ENG30 live
// allowance. Fresh starts are exercised through the real Restart button and
// the typed `restart` alias, then through Continue after a reload. The quiz
// checks read the generated authored bundle and the rendered panel, so no
// content ID or expected number is invented by this file.
import { expect, test, type Page } from 'playwright/test';
import type { Quiz } from '../src/core/combat/Quiz';
import type { QuizQuestion } from '../src/core/combat/QuizQuestion';
import { questions } from '../src/content/authored/questions';
import { quizzes } from '../src/content/authored/quizzes';
import {
  makeState,
  passAuthoredQuiz,
  readStorage,
  SAVE_KEY,
  scorePanel,
  seedStorage,
  START_POSITION,
  START_ROOM_TITLE,
  startFromLiveSave,
  startNewGame,
  submit,
  transcript,
  waitForLine,
  watchConsole,
  selectSavesTab,
} from './helpers';

interface SaveEnvelope {
  readonly savedAt: string;
  readonly state: {
    readonly turn: number;
    readonly player: {
      readonly position: {
        readonly worldId: string;
        readonly areaId: string;
        readonly roomId: string;
      };
      readonly lives: number;
    };
    readonly quiz: {
      readonly activeQuizId?: string;
      readonly questionIds: readonly string[];
      readonly answers: readonly unknown[];
    };
  };
}

async function savedGame(page: Page): Promise<SaveEnvelope> {
  const raw = await readStorage(page, SAVE_KEY);
  expect(raw, 'the live save exists').not.toBeNull();
  return JSON.parse(raw as string) as SaveEnvelope;
}

function initialLives(): number {
  const player = makeState()['player'] as { readonly lives: number };
  return player.lives;
}

function authoredQuiz(quizId: string): Quiz {
  const quiz = quizzes.find((entry) => entry.id === quizId);
  if (quiz === undefined) {
    throw new Error(`Generated authored quiz '${quizId}' is missing`);
  }
  return quiz;
}

function authoredQuestion(questionId: string): QuizQuestion {
  const question = questions.find((entry) => entry.id === questionId);
  if (question === undefined) {
    throw new Error(`Generated authored question '${questionId}' is missing`);
  }
  return question;
}

function quizPanel(page: Page) {
  return page.locator('.quiz-panel');
}

function requirementNode(page: Page) {
  return page.locator('.quiz-panel > p[aria-live="polite"]');
}

function requirementLine(quiz: Quiz, wrongAnswersSpent = 0): string {
  const allowance = Math.max(
    0,
    quiz.questionIds.length - quiz.passMark - wrongAnswersSpent,
  );
  return `Pass mark: ${quiz.passMark} correct of ${quiz.questionIds.length}. Wrong answers allowed: ${allowance}.`;
}

async function displayedQuestion(
  page: Page,
  quiz: Quiz,
): Promise<QuizQuestion> {
  // The prompt is the first direct paragraph (§6.1); the numbered options are
  // the panel's direct div children.
  const promptLine = await quizPanel(page).locator('> p').first().textContent();
  const prompt = (promptLine ?? '').replace(/^Question \d+ of \d+: /u, '');
  const question = quiz.questionIds
    .map((id) => authoredQuestion(id))
    .find((entry) => entry.prompt === prompt);
  if (question === undefined) {
    throw new Error(`No generated authored question for prompt: ${prompt}`);
  }
  return question;
}

async function answerNumber(
  page: Page,
  quiz: Quiz,
  isCorrect: boolean,
): Promise<string> {
  const question = await displayedQuestion(page, quiz);
  const right = question.correctOptionIds[0] ?? 0;
  const index = isCorrect ? right : (right + 1) % question.options.length;
  return String(index + 1);
}

// Canonical route observed in the running app: the Network Hub's east socket
// opens into the Lexicon Dome, and a second east reaches the Relay Dock. The
// dock's winding key keeps the gallery entry hazard-free, and the engineer's
// rehearsal opens the stair into the Relay Hall.
async function reachRelayHallFromLiveSave(page: Page): Promise<void> {
  await startFromLiveSave(page, { 'tutorial-complete': true });
  await submit(page, 'east');
  await waitForLine(page, 'The Network Hub');
  await submit(page, 'east');
  await waitForLine(page, 'The Lexicon Dome');
  await submit(page, 'east');
  await waitForLine(page, 'The Relay Dock');
  await submit(page, 'take winding key');
  await waitForLine(page, '> take winding key');
  await submit(page, 'up');
  await waitForLine(page, 'The Switch Gallery');
  await submit(page, 'ask engineer about switch to bit');
  await waitForLine(page, '> ask engineer about switch to bit');
  await expect(quizPanel(page)).toBeVisible();
  await passAuthoredQuiz(page, 'quiz-relay-prologue');
  await submit(page, 'use winding key on operating lever');
  await submit(page, 'up');
  await waitForLine(page, 'The Relay Hall');
}

async function enterRelayTypesQuiz(page: Page): Promise<Quiz> {
  // Groups 1 and 16: the prologue has no spare wrong answer, so the live
  // allowance case uses the bin warden's Relay Hall quiz (4 questions, 3 to
  // pass). The winding key keeps the gallery entry hazard-free.
  const quiz = authoredQuiz('quiz-relay-types');
  await reachRelayHallFromLiveSave(page);
  await submit(page, 'ask bin warden about data types');
  await expect(quizPanel(page)).toBeVisible();
  return quiz;
}

test.describe('engine follow-ups — fresh start and live allowance', () => {
  let errors: () => readonly string[];

  test.beforeEach(async ({ page }) => {
    errors = watchConsole(page);
    await seedStorage(page, {});
  });

  test.afterEach(() => {
    expect(errors(), 'no console errors during the flow').toEqual([]);
  });

  test('ENG24-FRESHSTART-01 — the Restart button persists a fresh game that Continue restores after reload', async ({
    page,
  }) => {
    await startNewGame(page);
    await submit(page, 'east');
    await waitForLine(page, 'The Network Hub');
    await submit(page, 'look');
    const progressed = await savedGame(page);
    expect(progressed.state.turn).toBeGreaterThan(0);
    expect(progressed.state.player.position.roomId).not.toBe(
      START_POSITION.roomId,
    );

    await selectSavesTab(page);
    await page.getByRole('button', { name: 'Restart', exact: true }).click();
    const fresh = await savedGame(page);
    expect(fresh.savedAt).not.toBe(progressed.savedAt);
    expect(fresh.state.turn).toBe(0);
    expect(fresh.state.player.position).toEqual(START_POSITION);
    expect(fresh.state.player.lives).toBe(initialLives());
    expect(fresh.state.quiz.questionIds).toEqual([]);
    await expect(scorePanel(page)).toContainText('Score: 0');
    await expect(scorePanel(page)).toContainText(`Lives: ${initialLives()}`);

    await page.goto('./');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.locator('.workspace')).toBeVisible();
    await expect(page.locator('.output-log')).toContainText(START_ROOM_TITLE);
    expect(await savedGame(page)).toEqual(fresh);
  });

  test('ENG24-FRESHSTART-01 — typed restart persists a fresh game that Continue restores after reload', async ({
    page,
  }) => {
    await startNewGame(page);
    await submit(page, 'east');
    await waitForLine(page, 'The Network Hub');
    await submit(page, 'look');
    const progressed = await savedGame(page);
    expect(progressed.state.turn).toBeGreaterThan(0);

    await submit(page, 'restart');
    // §4 clears the transcript on restart, so the typed echo is gone with the
    // previous session and only the fresh initial room batch remains.
    await expect(
      page.locator('.output-log > div', { hasText: '> restart' }),
    ).toHaveCount(0);
    await expect(page.locator('.output-log')).toContainText(START_ROOM_TITLE);
    const fresh = await savedGame(page);
    expect(fresh.savedAt).not.toBe(progressed.savedAt);
    expect(fresh.state.turn).toBe(0);
    expect(fresh.state.player.position).toEqual(START_POSITION);
    expect(fresh.state.player.lives).toBe(initialLives());
    expect(fresh.state.quiz.questionIds).toEqual([]);

    await page.goto('./');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.locator('.workspace')).toBeVisible();
    await expect(page.locator('.output-log')).toContainText(START_ROOM_TITLE);
    expect(await savedGame(page)).toEqual(fresh);
  });

  test('ENG30-REMAINING-02 — the live allowance drops on a wrong answer, holds on a correct answer and resets for the next quiz', async ({
    page,
  }) => {
    const quiz = await enterRelayTypesQuiz(page);
    const before = await transcript(page);
    await expect(requirementNode(page)).toHaveText(requirementLine(quiz));
    expect(quiz.questionIds.length - quiz.passMark).toBe(1);

    const wrong = await answerNumber(page, quiz, false);
    const wrongQuestion = await displayedQuestion(page, quiz);
    await submit(page, wrong);
    await expect(requirementNode(page)).toHaveText(requirementLine(quiz, 1));
    const allLines = await transcript(page);
    const added = allLines.slice(before.length);
    expect(
      added.filter(
        (line) => line.startsWith('Correct.') || line.startsWith('Incorrect.'),
      ),
    ).toEqual([`Incorrect. ${wrongQuestion.explanation}`]);
    expect(
      await quizPanel(page)
        .locator('button, a, input, select, textarea, [role="button"]')
        .count(),
    ).toBe(0);
    await expect(quizPanel(page).locator('> p').first()).toContainText(
      'Question 2 of',
    );
    const nextQuestion = await displayedQuestion(page, quiz);
    expect(nextQuestion.id).not.toBe(wrongQuestion.id);

    const right = await answerNumber(page, quiz, true);
    await submit(page, right);
    await expect(requirementNode(page)).toHaveText(requirementLine(quiz, 1));

    // Finish this quiz. One wrong answer has already spent the single spare,
    // so every remaining question must be answered correctly; the panel stays
    // open until the pass mark is reached (Group 1: 4 questions, 3 to pass).
    for (
      let answered = 2;
      answered < quiz.questionIds.length && (await quizPanel(page).isVisible());
      answered += 1
    ) {
      const correct = await answerNumber(page, quiz, true);
      await submit(page, correct);
    }
    await expect(quizPanel(page)).toBeHidden();

    // A different authored quiz starts with its own questionCount - passMark.
    const nextQuiz = authoredQuiz('quiz-relay-conversion');
    // W §2 step 6: take the hall's carry token before north, so the counting
    // deck's carry-surge hazard cannot fire on entry.
    await submit(page, 'take carry token');
    await waitForLine(page, 'Taken.');
    await submit(page, 'north');
    await waitForLine(page, 'The Counting Deck');
    await submit(page, 'ask carry surveyor about number conversion');
    await expect(quizPanel(page)).toBeVisible();
    await expect(requirementNode(page)).toHaveText(requirementLine(nextQuiz));
    expect(nextQuiz.questionIds.length - nextQuiz.passMark).toBe(1);
    await expect(quizPanel(page).locator('> p').first()).toContainText(
      'Question 1 of',
    );
  });
});
