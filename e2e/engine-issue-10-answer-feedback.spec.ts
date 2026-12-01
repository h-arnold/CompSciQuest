// Browser verification for engine issue 10 (ENG10-FEEDBACK-01). The settled
// contract is one player-facing line per answer: `Correct. ` or `Incorrect. `
// followed by the generated explanation unchanged. Suppressed bookkeeping and
// hint-penalty events must not leak into the transcript. Question IDs, option
// text and explanations come from the generated authored bundles; the displayed
// numbered options decide which number is typed, so a shuffled question order
// cannot make this test invent a course fact. Quiz panel and pass-mark display
// belong to other issues and are deliberately not asserted here.
//
// Anchor (round 2): the retired switchyard rehearsal (quiz-relay-prologue) is
// gone from the generated catalogue, so the anchor is now the ward's
// orientation audit, quiz-assistance-orientation. The route starts at the
// Arrival Bay, crosses the Network Hub, then walks the hazard-free ward
// corridor to the Records Office. The four accepted recovery records are
// seeded on the live save as deterministic preconditions; the quiz wording is
// the claim under test here, not the classmate recovery conversations. The
// route was walked in the browser before this spec was updated; no Relay Tower
// room is entered.
import { expect, test, type Page } from 'playwright/test';
import { questions } from '../src/content/authored/questions';
import { quizzes } from '../src/content/authored/quizzes';
import {
  seedStorage,
  startFromLiveSave,
  submit,
  transcript,
  waitForLine,
  watchConsole,
} from './helpers';

const QUIZ_ID = 'quiz-assistance-orientation';
const HINT_PENALTY = /hint penalty/iu;

type AuthoredQuestion = (typeof questions)[number];

const orientationQuiz = quizzes.find((quiz) => quiz.id === QUIZ_ID);
if (orientationQuiz === undefined) {
  throw new Error(`Generated authored quiz '${QUIZ_ID}' is missing`);
}
const orientationQuestions = orientationQuiz.questionIds.map((id) => {
  const question = questions.find((entry) => entry.id === id);
  if (question === undefined) {
    throw new Error(`Generated authored question '${id}' is missing`);
  }
  return question;
});

interface DisplayedQuestion {
  readonly question: AuthoredQuestion;
  readonly options: readonly string[];
}

function numberedOptions(lines: readonly string[]): readonly string[] {
  return lines.map((line) => {
    const match = /^\d+\. (.+)$/u.exec(line.trim());
    if (match?.[1] === undefined) {
      throw new Error(`Quiz panel line is not a numbered option: ${line}`);
    }
    return match[1];
  });
}

async function displayedQuestion(page: Page): Promise<DisplayedQuestion> {
  // The prompt is the first direct paragraph (§6.1); the numbered options are
  // the panel's direct div children. The trailing requirement paragraph is a
  // separate live region and is deliberately not read as an option.
  const promptLine = await page
    .locator('.quiz-panel > p')
    .first()
    .textContent();
  const first = promptLine ?? '';
  const prompt = first.replace(/^Question \d+ of \d+: /u, '');
  const question = orientationQuestions.find(
    (entry) => entry.prompt === prompt,
  );
  if (question === undefined) {
    throw new Error(`No generated authored question for prompt: ${prompt}`);
  }
  const lines = await page.locator('.quiz-panel > div').allTextContents();
  const options = numberedOptions(lines);
  expect(
    options,
    'the displayed options are the generated authored options, in order',
  ).toEqual(question.options);
  return { question, options };
}

// The authored question order is shuffled at quiz start, so the number typed is
// derived from the current panel rather than pinned to a question ID.
function optionNumber(
  displayed: DisplayedQuestion,
  isCorrect: boolean,
): number {
  const right = displayed.question.correctOptionIds[0] ?? 0;
  const index = isCorrect ? right : (right + 1) % displayed.options.length;
  return index + 1;
}

// The transcript renderer strips the authored inline-code markers, so the
// player-facing explanation is compared with the rendered form of the verbatim
// authored text. No wording is invented or relaxed.
function renderedExplanation(question: AuthoredQuestion): string {
  return question.explanation.replaceAll('`', '');
}

// Hazard-free ward route, confirmed in the running app on 2026-12-01. The live
// New Game save starts in the Arrival Bay, so the route first crosses east into
// the Network Hub before turning south. The four accepted recovery flags are
// the same preconditions used by the ward round three browser specs.
const RECOVERY_FLAGS = {
  'tutorial-complete': true,
  'nia-observation-recovered': true,
  'mateo-reading-recovered': true,
  'priya-reasoning-recovered': true,
  'kofi-operation-recovered': true,
} as const;

const WARD_ROUTE = [
  ['east', 'The Network Hub'],
  ['south', 'Intake Bay'],
  ['east', 'Demonstration Ward'],
  ['north', 'Records Office'],
] as const;

async function enterOrientationQuiz(page: Page): Promise<void> {
  await startFromLiveSave(page, RECOVERY_FLAGS);
  for (const [command, title] of WARD_ROUTE) {
    await submit(page, command);
    await waitForLine(page, title);
  }
  await submit(page, 'ask AI about the orientation');
  // `quiz-started` is a suppressed internal-ID event (application-and-ui.md
  // §6.1), so the panel and its first rendered question are the stable seam.
  await expect(page.locator('.quiz-panel')).toBeVisible();
  await expect(page.locator('.quiz-panel > p').first()).toContainText(
    'Question 1 of 4:',
  );
}

async function answerAndRead(
  page: Page,
  raw: string,
  before: readonly string[],
): Promise<readonly string[]> {
  await submit(page, raw);
  await waitForLine(page, `> ${raw}`);
  const lines = await transcript(page);
  return lines.slice(before.length);
}

function expectSingleFeedbackLine(
  added: readonly string[],
  expected: string,
): void {
  const feedback = added.filter(
    (line) => line.startsWith('Correct.') || line.startsWith('Incorrect.'),
  );
  expect(feedback, 'exactly one feedback line was appended').toEqual([
    expected,
  ]);
}

function expectNoLeaks(added: readonly string[], all: readonly string[]): void {
  const joined = added.join('\n');
  expect(joined).not.toContain(QUIZ_ID);
  for (const question of orientationQuestions) {
    expect(joined).not.toContain(question.id);
  }
  expect(all).not.toContain('Hint penalty: 0.');
  expect(
    all.some((line) => HINT_PENALTY.test(line)),
    'no hint-penalty transcript line appeared',
  ).toBe(false);
}

test.describe('engine issue 10 — answer feedback wording', () => {
  let errors: () => readonly string[];

  test.beforeEach(async ({ page }) => {
    errors = watchConsole(page);
    await seedStorage(page, {});
  });

  test.afterEach(() => {
    expect(errors(), 'no console errors during the flow').toEqual([]);
  });

  test('ENG10-FEEDBACK-01 — a correct answer prints one Correct. line with the verbatim explanation', async ({
    page,
  }) => {
    await enterOrientationQuiz(page);
    const displayed = await displayedQuestion(page);
    const raw = String(optionNumber(displayed, true));
    const before = await transcript(page);

    const added = await answerAndRead(page, raw, before);
    expectSingleFeedbackLine(
      added,
      `Correct. ${renderedExplanation(displayed.question)}`,
    );
    expectNoLeaks(added, await transcript(page));
  });

  test('ENG10-FEEDBACK-01 — a wrong answer prints one Incorrect. line with the verbatim explanation', async ({
    page,
  }) => {
    await enterOrientationQuiz(page);
    const displayed = await displayedQuestion(page);
    const raw = String(optionNumber(displayed, false));
    const before = await transcript(page);

    const added = await answerAndRead(page, raw, before);
    expectSingleFeedbackLine(
      added,
      `Incorrect. ${renderedExplanation(displayed.question)}`,
    );
    expectNoLeaks(added, await transcript(page));
  });

  test('ENG10-FEEDBACK-01 — correct then wrong answers each add exactly one line, with no hint penalty', async ({
    page,
  }) => {
    await enterOrientationQuiz(page);
    const first = await displayedQuestion(page);
    const beforeFirst = await transcript(page);
    const correctRaw = String(optionNumber(first, true));
    const firstAdded = await answerAndRead(page, correctRaw, beforeFirst);
    expectSingleFeedbackLine(
      firstAdded,
      `Correct. ${renderedExplanation(first.question)}`,
    );

    const second = await displayedQuestion(page);
    const beforeSecond = await transcript(page);
    const wrongRaw = String(optionNumber(second, false));
    const secondAdded = await answerAndRead(page, wrongRaw, beforeSecond);
    expectSingleFeedbackLine(
      secondAdded,
      `Incorrect. ${renderedExplanation(second.question)}`,
    );

    const all = await transcript(page);
    expectNoLeaks([...firstAdded, ...secondAdded], all);
  });
});
