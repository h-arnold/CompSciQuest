// ENG8-LOGID-01 — browser evidence that internal-state events emit no
// transcript line while genuine player-facing output still renders. All flows
// use the running app and real authored IDs; no event seam is injected.
import { expect, test, type Page } from 'playwright/test';
import { hazards } from '../src/content/authored/hazards';
import { questions } from '../src/content/authored/questions';
import { quizzes } from '../src/content/authored/quizzes';
import {
  passAuthoredQuiz,
  seedStorage,
  startFromLiveSave,
  submit,
  transcript,
  watchConsole,
} from './helpers';

test.beforeEach(async ({ page }) => {
  await seedStorage(page);
});

// These wordings are exactly the debug strings reported in PLAYTEST_ISSUES #8
// and settled for suppression in ENGINE_ISSUES Batch E2.
const INTERNAL_LINE_PATTERNS = [
  /^Hazard hazard-[^:]*: /u,
  /^Quiz quiz-[^ ]+ (?:started|failed)/u,
  /^Conversation started with /u,
  /^Conversation ended /u,
  /^Entered conversation node /u,
  /^Left the conversation node\./u,
  /actorstate-[a-z-]+/u,
  /^Hint penalty: /u,
];

function noInternalLeaks(lines: readonly string[]): void {
  for (const pattern of INTERNAL_LINE_PATTERNS) {
    expect(
      lines.filter((line) => pattern.test(line)),
      `no transcript line matching ${pattern.toString()}`,
    ).toEqual([]);
  }
}

// Group 1 row 20: the retired overheat hazard is the Relay Tower entry trap.
function overheatMessage(): string {
  const hazard = hazards.find((entry) => entry.id === 'hazard-relay-overheat');
  if (hazard === undefined) {
    throw new Error('Unknown authored hazard hazard-relay-overheat');
  }
  const message = hazard.effects.find((effect) => effect.kind === 'message');
  if (message === undefined || message.kind !== 'message') {
    throw new Error(
      'Authored hazard hazard-relay-overheat has no message effect',
    );
  }
  return message.text;
}

// Questions are shuffled; the displayed option text, not its printed number,
// decides which numbered answer is typed.
async function answerDisplayed(
  page: Page,
  quizId: string,
  isCorrect: boolean,
): Promise<string[]> {
  const quiz = quizzes.find((entry) => entry.id === quizId);
  if (quiz === undefined) throw new Error(`Unknown authored quiz ${quizId}`);
  const added: string[] = [];
  for (let index = 0; index < quiz.questionIds.length; index += 1) {
    const promptLine = await page
      .locator('.quiz-panel > p')
      .first()
      .textContent();
    const prompt = (promptLine ?? '').replace(/^Question \d+ of \d+: /u, '');
    const question = quiz.questionIds
      .map((id) => questions.find((entry) => entry.id === id))
      .find((entry) => entry?.prompt === prompt);
    if (question === undefined) throw new Error(`No question for ${prompt}`);
    const options = await page.locator('.quiz-panel > div').allTextContents();
    const right = question.correctOptionIds[0] ?? 0;
    const wanted = isCorrect ? right : (right + 1) % question.options.length;
    const shown = options.findIndex((line) => {
      const match = /^\d+\. (.+)$/u.exec(line.trim());
      return match?.[1] === question.options[wanted];
    });
    if (shown === -1) throw new Error(`Option not displayed for ${prompt}`);
    added.push(...(await command(page, `answer ${shown + 1}`)));
  }
  return added;
}

async function command(page: Page, raw: string): Promise<string[]> {
  const beforeLines = await transcript(page);
  const before = beforeLines.length;
  await submit(page, raw);
  await page.waitForFunction(
    ({ text, count }) =>
      [...document.querySelectorAll('.output-log > div')]
        .slice(count)
        .some((line) => line.textContent === `> ${text}`),
    { text: raw, count: before },
  );
  const afterLines = await transcript(page);
  return afterLines.slice(before);
}

test('ENG8-LOGID-01 — hazard, conversation and quiz-pass flows keep the log player-facing', async ({
  page,
}) => {
  const errors = watchConsole(page);
  // Seed the accepted hub-card precondition so the ordinary east route reaches
  // the authored overheat hazard and the same no-debug-line assertions apply.
  // The canonical route is arrival, hub, Lexicon Dome, Relay Dock, gallery.
  await startFromLiveSave(page, { 'tutorial-complete': true });

  const question = await command(page, 'ask ai about why here');
  expect(question.join('\n')).toContain(
    "You've been pulled into the machine's world",
  );
  noInternalLeaks(question);

  await command(page, 'east');
  await command(page, 'east');
  await command(page, 'east');
  // Group 1: without the winding key the gallery entry overheats and returns
  // the player to the Relay Hall, costing one life.
  const hazard = await command(page, 'up');
  expect(hazard).toContain(overheatMessage());
  expect(hazard).toContain('Lives: 2.');
  expect(hazard.indexOf('The Switch Gallery')).toBeLessThan(
    hazard.indexOf(overheatMessage()),
  );
  noInternalLeaks(hazard);

  await command(page, 'down');
  const quizStart = await command(page, 'ask engineer about switch to bit');
  expect(
    quizStart.some((line) => /^\d+\. /u.test(line)),
    'numbered quiz options still render',
  ).toBe(true);
  noInternalLeaks(quizStart);

  const beforeAnswers = await transcript(page);
  await passAuthoredQuiz(page, 'quiz-relay-prologue');
  const afterAnswers = await transcript(page);
  const answers = afterAnswers.slice(beforeAnswers.length);
  // Issue 10 / application-and-ui.md §6.1: answer-evaluated renders one line
  // prefixed with the fixed 'Correct. ' copy, followed by the verbatim text.
  expect(
    answers.some((line) => line.startsWith('Correct. The engineer ')),
    'explanation text still renders',
  ).toBe(true);
  expect(answers).toContain('Topic completed: Switch to bit.');
  noInternalLeaks(answers);

  const farewell = await command(page, 'bye');
  noInternalLeaks(farewell);
  noInternalLeaks(await transcript(page));
  expect(errors()).toEqual([]);
});

test('ENG8-LOGID-01 — a failed quiz shows its outcome without a debug line', async ({
  page,
}) => {
  const errors = watchConsole(page);
  await startFromLiveSave(page, { 'tutorial-complete': true });
  await command(page, 'east');
  await command(page, 'east');
  await command(page, 'east');
  await command(page, 'take winding key');
  await command(page, 'up');

  const quizStart = await command(page, 'ask engineer about switch to bit');
  const answers = await answerDisplayed(page, 'quiz-relay-prologue', false);
  // Group 1 row 21: matched by verbatim text because questions are shuffled.
  expect(
    [...quizStart, ...answers].some((line) =>
      line.includes('a transistor acting as a switch, holding zero or one'),
    ),
  ).toBe(true);

  // The prologue failure is harmless: no life is charged and the player stays
  // in the Switch Gallery (Group 1 row 16, Q onFail).
  expect(answers.join('\n')).not.toContain('Lives: 2.');
  expect(answers.join('\n')).toContain('The Switch Gallery');
  expect(answers.join('\n')).toContain(
    'The engineer writes the missed step on a scrap of tape',
  );
  noInternalLeaks(answers);
  noInternalLeaks(await transcript(page));
  expect(errors()).toEqual([]);
});
