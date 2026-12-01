// Browser verification for engine issue 9 (ENG9-BAREANSWER-01 and
// ENG9-ASKINFER-01). All content IDs come from the generated authored bundles;
// the game is driven through the real Command box in Chromium. Feedback wording
// and pass marks belong to other issues and are deliberately not asserted.
import { expect, test, type Page } from 'playwright/test';
import { conversationTopics } from '../src/content/authored/conversation-topics';
import { nodes } from '../src/content/authored/nodes';
import { questions } from '../src/content/authored/questions';
import { quizzes } from '../src/content/authored/quizzes';
import {
  SAVE_KEY,
  readStorage,
  seedStorage,
  startFromLiveSave,
  startNewGame,
  submit,
  transcript,
  waitForLine,
  watchConsole,
} from './helpers';

// Group 6: the unseen-actor fallback is not the canonical unknown line.
const UNKNOWN =
  'Nothing here answers to that. Have a look around, or type help for the controls.';
const OUT_OF_RANGE = 'That answer is not one of the choices.';
const AI_ID = 'npc-the-ai';
const ARRIVAL_ANSWER = "You've been pulled into the machine's world";
const BUREAU_ANSWER =
  "The five working shapes are stencilled in the counter's wood";

interface QuizState {
  readonly activeQuizId?: string;
  readonly questionIds: readonly string[];
  readonly index: number;
  readonly correctCount: number;
  readonly answers: readonly number[];
}

interface ConsoleWatch {
  readonly errors: () => readonly string[];
  readonly asset404s: () => number;
}

// A missing favicon is a static-asset issue owned by the UI slice; the existing
// content-generated.spec.ts makes the same distinction. Application errors and
// uncaught page errors are never filtered.
function watchAppConsole(page: Page): ConsoleWatch {
  const errors = watchConsole(page);
  let asset404s = 0;
  page.on('console', (message) => {
    if (
      message.type() === 'error' &&
      message.location().url.includes('favicon.ico')
    ) {
      asset404s += 1;
    }
  });
  return { errors, asset404s: () => asset404s };
}

// Candidate presence uses only the authored relations named in npcs.md §2 and
// shared-rules.md §3; this is a test oracle, not a copy of the production seam.
function candidateActors(roomId: string): readonly string[] {
  const actors = new Set<string>();
  for (const topic of [
    ...conversationTopics,
    ...nodes.flatMap((node) => node.topics),
  ]) {
    const scope = topic.isActive;
    const present =
      scope.kind === 'in-room'
        ? scope.roomId === roomId
        : scope.kind === 'all' &&
          scope.of.some((of) => of.kind === 'in-room' && of.roomId === roomId);
    if (present && topic.actorId !== undefined) actors.add(topic.actorId);
  }
  return [...actors];
}

async function savedQuiz(page: Page): Promise<QuizState> {
  await submit(page, 'save');
  await expect.poll(() => readStorage(page, SAVE_KEY)).not.toBeNull();
  const raw = await readStorage(page, SAVE_KEY);
  if (raw === null) throw new Error('Save was not written');
  return (JSON.parse(raw) as { state: { quiz: QuizState } }).state.quiz;
}

// quiz-started is a suppressed internal event; question-asked renders the
// authored prompt (application-and-ui.md §6.1). The quiz shuffles its question
// ids, so any authored prologue prompt may be the player-facing first one.
function prologuePrompts(): readonly string[] {
  const quiz = quizzes.find(
    (candidate) => candidate.id === 'quiz-relay-prologue',
  );
  if (quiz === undefined) throw new Error('No authored quiz-relay-prologue');
  return quiz.questionIds.map((questionId) => {
    const question = questions.find((candidate) => candidate.id === questionId);
    if (question === undefined) {
      throw new Error(`No authored question ${questionId}`);
    }
    return question.prompt;
  });
}

async function displayedAuthoredQuestion(
  page: Page,
): Promise<(typeof questions)[number]> {
  const quiz = quizzes.find(
    (candidate) => candidate.id === 'quiz-relay-prologue',
  );
  if (quiz === undefined) throw new Error('No authored quiz-relay-prologue');
  const promptLine = await page
    .locator('.quiz-panel > p')
    .first()
    .textContent();
  const prompt = (promptLine ?? '').replace(/^Question \d+ of \d+: /u, '');
  const question = quiz.questionIds
    .map((id) => {
      const found = questions.find((entry) => entry.id === id);
      if (found === undefined) throw new Error(`No authored question ${id}`);
      return found;
    })
    .find((entry) => entry.prompt === prompt);
  if (question === undefined) throw new Error(`No question for ${prompt}`);
  return question;
}

async function enterPrologueQuiz(page: Page): Promise<void> {
  // Group 1 seam: the dock's winding key prevents the gallery hazard. The
  // canonical route passes the Lexicon Dome between the hub and the dock.
  await startFromLiveSave(page, { 'tutorial-complete': true });
  await submit(page, 'east');
  await waitForLine(page, '> east');
  await submit(page, 'east');
  await waitForLine(page, 'The Lexicon Dome');
  await submit(page, 'east');
  await waitForLine(page, 'The Relay Dock');
  await submit(page, 'take winding key');
  await waitForLine(page, '> take winding key');
  await submit(page, 'up');
  await waitForLine(page, 'The Switch Gallery');
  await submit(page, 'ask engineer about switch to bit');
  const prompts = prologuePrompts();
  await expect
    .poll(async () => {
      const lines = await transcript(page);
      return prompts.some((prompt) => lines.includes(prompt));
    })
    .toBe(true);
  await expect(page.locator('.quiz-panel')).toBeVisible();
}

test.describe('engine issue 9 — quick quiz answers and inferred ask', () => {
  let consoleWatch: ConsoleWatch;

  test.beforeEach(async ({ page }) => {
    consoleWatch = watchAppConsole(page);
    await seedStorage(page, {});
  });

  test.afterEach(() => {
    expect(
      consoleWatch.errors(),
      'only the favicon static-asset 404 may appear in the console',
    ).toHaveLength(consoleWatch.asset404s());
  });

  test('ENG9-BAREANSWER-01 — a bare number answers the displayed option and records the choice', async ({
    page,
  }) => {
    await enterPrologueQuiz(page);
    const panel = page.locator('.quiz-panel');
    const before = await panel.textContent();
    expect(before).toContain('Question 1 of 2');

    await submit(page, '1');
    await waitForLine(page, '> 1');

    await expect(panel).toContainText('Question 2 of 2');
    expect(
      await panel.textContent(),
      'the quiz advances after a bare number',
    ).not.toBe(before);
    expect(await transcript(page)).toContain('> 1');

    const quiz = await savedQuiz(page);
    expect(quiz.activeQuizId).toBe('quiz-relay-prologue');
    expect(quiz.index, 'the next question is shown').toBe(1);
    expect(quiz.answers, 'the chosen option was recorded').toEqual([0]);
  });

  test('ENG9-BAREANSWER-01 — answer N and exact option text still work, letters and out-of-range do not', async ({
    page,
  }) => {
    await enterPrologueQuiz(page);
    const panel = page.locator('.quiz-panel');
    const before = await panel.textContent();

    for (const letter of ['a', 'b', 'c']) {
      await submit(page, letter);
      await waitForLine(page, `> ${letter}`);
      expect(
        await transcript(page),
        `${letter} is not a quiz answer`,
      ).toContain(UNKNOWN);
      expect(await panel.textContent(), 'the quiz did not advance').toBe(
        before,
      );
    }

    await submit(page, '9');
    await waitForLine(page, '> 9');
    expect(await transcript(page)).toContain(OUT_OF_RANGE);
    expect(await panel.textContent(), 'out of range did not advance').toBe(
      before,
    );

    // The displayed question is resolved against the catalogue and answered
    // with its authored correct option: the attempt must pass (pass mark 2
    // of 2) for the pass flag below to be meaningful.
    const first = await displayedAuthoredQuestion(page);
    const firstCorrect = first.correctOptionIds[0];
    expect(firstCorrect, 'a correct option is authored').toBeDefined();
    const firstAnswer = `answer ${(firstCorrect as number) + 1}`;
    await submit(page, firstAnswer);
    await waitForLine(page, `> ${firstAnswer}`);
    await expect(panel).toContainText('Question 2 of 2');

    // Match the displayed question's verbatim option text (decision
    // escalation 4: question order is shuffled at runtime).
    const question = await displayedAuthoredQuestion(page);
    // Every prologue option carries punctuation, and the tokenizer strips
    // punctuation before parsing `answer <N>`. The documented exact-option
    // form submits the whole displayed line instead, which preserves the
    // comma and resolves the verbatim option (decision escalation 4). The
    // submitted text is the displayed question's correct option.
    const correct = question.correctOptionIds[0];
    const option =
      correct === undefined ? undefined : question.options[correct];
    expect(
      option,
      'a correct option is shown for the text alias',
    ).toBeDefined();
    const typed = `  ${option as string}  `;
    await submit(page, typed);
    await waitForLine(page, `> ${typed}`);
    // The prologue has two questions, so the second accepted form ends it.
    await expect(panel).toBeHidden();

    // A completed attempt is cleared on save (storage-schema.md §3.2):
    // endQuiz resets the quiz DTO to the empty shape and omits activeQuizId,
    // so the pass these two accepted forms earned is carried by the
    // quiz-passed flag, not by a quiz DTO that still shows progress.
    const quiz = await savedQuiz(page);
    expect(quiz.activeQuizId, 'the attempt closed').toBeUndefined();
    expect(quiz.questionIds).toEqual([]);
    expect(quiz.index).toBe(0);
    expect(quiz.correctCount).toBe(0);
    expect(quiz.answers).toEqual([]);
    const saved = await readStorage(page, SAVE_KEY);
    expect(saved, 'a save was written').not.toBeNull();
    const flags = (
      JSON.parse(saved as string) as {
        state: { flags: Record<string, boolean> };
      }
    ).state.flags;
    expect(flags['quiz-passed:quiz-relay-prologue']).toBe(true);
  });

  test('ENG9-BAREANSWER-01 — a bare number outside a quiz takes the friendly unknown path', async ({
    page,
  }) => {
    await startNewGame(page);
    for (const raw of ['1', '2']) {
      await submit(page, raw);
      await waitForLine(page, `> ${raw}`);
    }
    const lines = await transcript(page);
    expect(lines.filter((line) => line === UNKNOWN)).toHaveLength(2);
    await expect(page.locator('.quiz-panel')).toBeHidden();

    const quiz = await savedQuiz(page);
    expect(quiz.activeQuizId).toBeUndefined();
    expect(quiz.answers).toEqual([]);
  });

  test('ENG9-ASKINFER-01 — ask about <topic> infers the only present actor', async ({
    page,
  }) => {
    expect(candidateActors('room-arrival')).toEqual([AI_ID]);
    await startNewGame(page);
    await submit(page, 'ask about why here');
    await waitForLine(page, '> ask about why here');

    const lines = await transcript(page);
    expect(lines.join('\n')).toContain(ARRIVAL_ANSWER);
    await expect(page.locator('.conversation-panel')).toContainText(
      'Talking with',
    );
  });

  test('ENG9-ASKINFER-01 — explicit ask <npc> about <topic> still works', async ({
    page,
  }) => {
    await startNewGame(page);
    await submit(page, 'ask ai about why here');
    await waitForLine(page, '> ask ai about why here');

    const lines = await transcript(page);
    expect(lines.join('\n')).toContain(ARRIVAL_ANSWER);
    await expect(page.locator('.conversation-panel')).toContainText(
      'Talking with',
    );
  });

  test('ENG9-ASKINFER-01 — the retired interface detour is gone; the hub AI answers why here', async ({
    page,
  }) => {
    // Group 4 row 29: there is no room-entry-interface and no hub `in` exit.
    expect(candidateActors('room-entry-interface')).toEqual([]);
    await startNewGame(page);
    await submit(page, 'east');
    await waitForLine(page, '> east');
    await submit(page, 'in');
    await waitForLine(page, '> in');
    // The failed move leaves the player in the hub with the AI present.
    await expect(
      page.locator('.output-log > div', { hasText: 'The Network Hub' }).first(),
    ).toBeVisible();

    const before = await transcript(page);
    await submit(page, 'ask about why here');
    await waitForLine(page, '> ask about why here');
    const after = await transcript(page);
    // Group 6 row 25: topic-ai-default rotates; pin none of its three replies.
    const added = after.slice(before.length);
    expect(added).toContain('> ask about why here');
    expect(
      added.some((line) =>
        [
          "Computer science hasn't had your full attention",
          'Take the east route to the Network Hub',
          'A small glow has appeared beside your name.',
        ].some((reply) => line.includes(reply)),
      ),
    ).toBe(true);
    await expect(page.locator('.conversation-panel')).toBeVisible();
  });

  test('ENG9-ASKINFER-01 — several present actors take the unknown path without a disambiguation prompt', async ({
    page,
  }) => {
    expect(candidateActors('room-pattern-bureau').length).toBeGreaterThan(1);
    // The hub's north socket needs the ward mark before the Bureau route works.
    await startFromLiveSave(page, { 'tutorial-complete': true });
    for (const raw of ['east', 'north', 'east']) {
      await submit(page, raw);
      await waitForLine(page, `> ${raw}`);
    }

    const before = await transcript(page);
    await submit(page, 'ask about paperwork');
    await waitForLine(page, '> ask about paperwork');
    const after = await transcript(page);
    expect(after.slice(before.length)).toEqual([
      '> ask about paperwork',
      UNKNOWN,
    ]);
    await expect(page.locator('.conversation-panel')).toBeHidden();

    await submit(page, 'ask loomwright about shapes');
    await waitForLine(page, '> ask loomwright about shapes');
    const lines = await transcript(page);
    expect(lines.join('\n')).toContain(BUREAU_ANSWER);
    await expect(page.locator('.conversation-panel')).toContainText(
      'Talking with',
    );
  });
});
