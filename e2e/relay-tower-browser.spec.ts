// Relay Tower browser pins for the early quiz finish and hint visibility.
// Matrix: RT-E1, RT-E2. The seeded states reproduce the confirmed
// .opencode/scratchpad/slices/rt-browser/qa-report.md flows: a live New Game
// save is edited, written back through SaveManager's v1 gate and entered with
// the title screen's Continue button. All IDs and prose fragments come from
// the generated authored bundles, not from hand-written fixtures.
import { expect, test, type Page } from 'playwright/test';
import { SAVE_KEY } from '../src/application/SaveManager';
import { areas } from '../src/content/authored/areas';
import { hints } from '../src/content/authored/hints';
import { questions } from '../src/content/authored/questions';
import { quizzes } from '../src/content/authored/quizzes';
import { worlds } from '../src/content/authored/worlds';
import {
  expectWorkspace,
  readStorage,
  scorePanel,
  SAVED_AT,
  seedStorage,
  startNewGame,
  submit,
  transcript,
  watchConsole,
} from './helpers';

interface SeedState {
  player: {
    position: { worldId: string; areaId: string; roomId: string };
    inventory: string[];
    lives: number;
  };
  flags: Record<string, boolean>;
  hints: Record<string, { levelsShown: number[]; lastShownTurn?: number }>;
  quiz: {
    activeQuizId?: string;
    questionIds: string[];
    index: number;
    correctCount: number;
    answers: number[];
  };
  quizAttempts: Record<string, number>;
  counters: Record<string, number>;
  progress: Array<{
    worldId: string;
    areaId: string;
    visitedRooms: string[];
    completedTopics: string[];
    earnedScore: number;
    maxScore: number;
  }>;
}

const QUIZ_ID = 'quiz-relay-types';
const HALL_ID = 'room-relay-hall';
const WORLD_ID = worlds[0]?.id ?? '';
const RELAY_AREA_ID = 'area-1-2-1-data-representation';

function authoredQuiz(): (typeof quizzes)[number] {
  const quiz = quizzes.find((entry) => entry.id === QUIZ_ID);
  if (quiz === undefined) throw new Error(`Missing authored quiz ${QUIZ_ID}`);
  return quiz;
}

function authoredQuestion(id: string): (typeof questions)[number] {
  const question = questions.find((entry) => entry.id === id);
  if (question === undefined)
    throw new Error(`Missing authored question ${id}`);
  return question;
}

function authoredHint(id: string): string {
  const sequence = hints.find((entry) => entry.id === id);
  const text = sequence?.levels.find((level) => level.level === 1)?.text;
  if (text === undefined) throw new Error(`Missing authored hint ${id}`);
  return text.slice(0, 60);
}

// Level 1 unlocks on genuine stuck evidence the card declares, so the seed
// reads the threshold from the authored condition instead of repeating the
// counter name. The first failed-attempts branch is the quiz evidence the
// ladder resolves in a hall with no active quiz.
function binStuckEvidence(): Record<string, number> {
  const levelOne = hints
    .find((entry) => entry.id === 'hint-bin-values')
    ?.levels.find((level) => level.level === 1);
  if (levelOne === undefined)
    throw new Error('Missing authored level 1 for hint-bin-values');
  const unlock = levelOne.unlock;
  const branches = unlock.kind === 'any' ? unlock.of : [unlock];
  const evidence = branches.find(
    (branch) =>
      branch.kind === 'counter-at-least' &&
      branch.key.startsWith('failed-attempts:'),
  );
  if (evidence === undefined || evidence.kind !== 'counter-at-least') {
    throw new Error('Authored bin ladder level 1 has no failed attempt');
  }
  return { [evidence.key]: evidence.value };
}

const BIN_STUCK_EVIDENCE = binStuckEvidence();

function hallPreconditions(state: SeedState): void {
  const area = areas.find((entry) => entry.id === RELAY_AREA_ID);
  if (area === undefined)
    throw new Error(`Missing authored area ${RELAY_AREA_ID}`);
  state.player.position = {
    worldId: WORLD_ID,
    areaId: area.id,
    roomId: HALL_ID,
  };
  state.flags = {
    ...state.flags,
    'tutorial-complete': true,
    'quiz-passed:quiz-assistance-orientation': true,
  };
  state.progress = [
    {
      worldId: WORLD_ID,
      areaId: area.id,
      visitedRooms: [HALL_ID],
      completedTopics: [],
      earnedScore: 0,
      maxScore: 0,
    },
  ];
}

// The live New Game save supplies the complete, reference-valid v1 state;
// only the fields named by each row are replaced before the Continue gate.
async function seedFromLiveSave(
  page: Page,
  edit: (state: SeedState) => void,
): Promise<void> {
  await startNewGame(page);
  await submit(page, 'save');
  const raw = await readStorage(page, SAVE_KEY);
  if (raw === null) throw new Error('New Game did not write a live save');
  const envelope = JSON.parse(raw) as { state: SeedState };
  edit(envelope.state);
  await seedStorage(page, {
    save: JSON.stringify({
      version: 1,
      savedAt: SAVED_AT,
      state: envelope.state,
    }),
  });
  await page.goto('./');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expectWorkspace(page);
}

function countLines(lines: readonly string[], text: string): number {
  return lines.filter((line) => line.includes(text)).length;
}

const noConsoleErrors: () => readonly string[] = () => [];

test.describe('Relay Tower browser behaviour', () => {
  let errors = noConsoleErrors;

  test.beforeEach(async ({ page }) => {
    errors = watchConsole(page);
    await seedStorage(page, {});
  });

  test.afterEach(() => {
    expect(errors(), 'no console errors').toEqual([]);
  });

  test('RT-E1 — an unreachable pass mark ends the attempt on the wrong answer without a second onFail', async ({
    page,
  }) => {
    const questionIds = authoredQuiz().questionIds;
    const questionFourPrompt = authoredQuestion(questionIds[3] ?? '').prompt;
    const failureMessage = authoredQuiz().onFail.find(
      (effect) => effect.kind === 'message',
    );
    if (failureMessage === undefined || failureMessage.kind !== 'message') {
      throw new Error('Authored onFail has no message');
    }
    const failureFragment = failureMessage.text.slice(0, 60);

    await seedFromLiveSave(page, (state) => {
      hallPreconditions(state);
      state.quiz = {
        activeQuizId: QUIZ_ID,
        questionIds: [...questionIds],
        index: 2,
        correctCount: 0,
        answers: [0, 0],
      };
      state.quizAttempts = { [QUIZ_ID]: 1 };
    });

    const panel = page.locator('.quiz-panel');
    await expect(panel).toBeVisible();
    await expect(panel).toContainText('Question 3 of 4');
    await expect(panel).toContainText(
      'Pass mark: 3 correct of 4. Wrong answers allowed: 0.',
    );

    await submit(page, 'answer 1');

    await expect(panel).toBeHidden();
    expect(await panel.textContent()).toBe('');
    const afterAnswer = await transcript(page);
    const joined = afterAnswer.join('\n');
    expect(joined).toContain('> answer 1');
    expect(joined).toContain('Incorrect.');
    expect(joined).not.toContain(questionFourPrompt);
    expect(joined).not.toContain('Pass mark:');
    expect(countLines(afterAnswer, failureFragment)).toBe(1);
    expect(countLines(afterAnswer, 'Lives: 2.')).toBe(1);
    await expect(scorePanel(page)).toContainText('Total score: 0');
    await expect(scorePanel(page)).toContainText('Lives: 2');

    // A later turn must not re-run the end event or the authored onFail.
    await submit(page, 'look');
    const afterLook = await transcript(page);
    expect(afterLook.length).toBeGreaterThan(afterAnswer.length);
    expect(afterLook.join('\n')).not.toContain(questionFourPrompt);
    expect(countLines(afterLook, failureFragment)).toBe(1);
    expect(countLines(afterLook, 'Lives:')).toBe(1);
    await expect(panel).toBeHidden();
    await expect(scorePanel(page)).toContainText('Lives: 2');
  });

  test('RT-E2 — a room change clears the visible hint while commands continue', async ({
    page,
  }) => {
    const binFragment = authoredHint('hint-bin-values');
    await seedFromLiveSave(page, (state) => {
      hallPreconditions(state);
      // Level 1 of the bin ladder opens on two failed types-quiz attempts,
      // the only evidence left once the quiz itself is cleared.
      state.counters = {
        ...state.counters,
        ...BIN_STUCK_EVIDENCE,
      };
      state.hints = {};
      state.quiz = { questionIds: [], index: 0, correctCount: 0, answers: [] };
      state.quizAttempts = {};
    });

    const panel = page.locator('.hint-panel');
    await expect(panel).toBeHidden();

    await submit(page, 'hint');
    await expect(panel).toBeVisible();
    await expect(panel).toContainText('Hint 1:');
    await expect(panel).toContainText(binFragment);

    await submit(page, 'down');
    await expect(panel).toBeHidden();
    expect(await panel.textContent()).toBe('');
    const lines = await transcript(page);
    expect(lines.join('\n')).toContain('> down');
    expect(lines.length).toBeGreaterThan(1);
  });

  test('RT-E2 — passing the types quiz hides its ladder but keeps the unrelated tally ladder', async ({
    page,
  }) => {
    const binFragment = authoredHint('hint-bin-values');
    const tallyFragment = authoredHint('hint-tally-carries');
    await seedFromLiveSave(page, (state) => {
      hallPreconditions(state);
      // The explicit hint below restores the bin ladder, so its authored
      // level 1 needs the same failed-attempt evidence as the row above.
      state.counters = {
        ...state.counters,
        ...BIN_STUCK_EVIDENCE,
      };
      // Continue is a state replacement, so it clears the rendered hint view
      // (application-and-ui.md §7.2). Only the unrelated tally ladder is
      // seeded; the bin ladder is shown again below with a live hint command.
      state.hints = {
        'hint-tally-carries': { levelsShown: [1] },
      };
      state.quiz = {
        activeQuizId: QUIZ_ID,
        questionIds: [...authoredQuiz().questionIds],
        index: 3,
        correctCount: 2,
        answers: [3, 2, 0],
      };
      state.quizAttempts = { [QUIZ_ID]: 1 };
    });

    const quizPanel = page.locator('.quiz-panel');
    const hintPanel = page.locator('.hint-panel');
    await expect(quizPanel).toContainText('Question 4 of 4');
    // An explicit hint target outranks the quiz context (hints.md §3), so this
    // restores the bin ladder in the view after Continue cleared it.
    await submit(page, 'hint puzzle bin the values');
    await expect(hintPanel).toBeVisible();
    await expect(hintPanel).toContainText(binFragment);

    // Question 4's third displayed option is the authored correct one.
    await submit(page, 'answer 3');

    await expect(quizPanel).toBeHidden();
    expect(await quizPanel.textContent()).toBe('');
    await expect(hintPanel).toBeVisible();
    await expect(hintPanel).toContainText(tallyFragment);
    expect(await hintPanel.textContent()).not.toContain(binFragment);
    const lines = await transcript(page);
    expect(lines.join('\n')).toContain('> answer 3');
    expect(lines.join('\n')).toContain('Correct.');
    expect(countLines(lines, 'Lives:')).toBe(0);
    await expect(scorePanel(page)).toContainText('Total score: 1');
    await expect(scorePanel(page)).toContainText('Lives: 3');
  });
});
