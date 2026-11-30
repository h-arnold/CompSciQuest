// Red tests for ENG-HINTRETRY-01. Canonical contracts:
// docs/developer/hints.md §3 (L49–87), §4 (L89–111), §5 (L113–118);
// docs/developer/combat.md §3 (L54–91), §4 (L93–113), §5 (L115–123);
// docs/developer/storage-schema.md §3.2 (L111–114), §5 (L171–177);
// docs/developer/application-and-ui.md §4 (L235–239), §6.1 (L562),
// §7.1 (L599), §7.2 (L654–670). Graph owners: Game (src/application/Game.ts:L45),
// GameEvent quiz-started (src/core/events/GameEvent.ts:L60), HintPanel
// (src/ui/HintPanel.ts:L6) and HintSystem (src/core/hints/HintSystem.ts:L13).
// C-HINTRETRY-02 GAP resolved by the user's explicit decision: a retry clears
// the transient hint VIEW when `quiz-started` is published. Persisted
// state.hints, penalties, cooldowns and quiz scoring are untouched.
import { afterEach, describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import { catalogueOf } from '../../src/content/Catalogue';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { Game } from '../../src/application/Game';
import type { GameStateDto } from '../../src/core/GameState';
import type { QuizQuestion } from '../../src/core/combat/QuizQuestion';
import { HintPanel } from '../../src/ui/HintPanel';
import {
  authoredBundle,
  authoredGame,
  authoredNpc,
  authoredState,
  eventTypes,
  messageTexts,
  readSave,
  switchyardProgress,
} from '../fixtures/authored';
import { makeEnvelope } from '../fixtures/persistence';
import { installFakeDocument, restoreDocument } from '../fixtures/ui';

type AuthoredFixture = ReturnType<typeof authoredGame>;

const ENGINEER_ID = 'npc-relay-engineer';
const WARDEN_ID = 'npc-bin-warden';

const STALE_HINTS: GameStateDto['hints'] = {
  'hint-tally-carries': { levelsShown: [1], lastShownTurn: 1 },
  'hint-bin-values': { levelsShown: [1], lastShownTurn: 2 },
};

function authoredLevelOneHintText(hintId: string): string {
  const definition = authoredBundle.hints
    .getById(hintId)
    ?.levels.find((entry) => entry.level === 1);
  if (definition === undefined) {
    throw new Error(`Authored hint '${hintId}' has no level 1.`);
  }
  return definition.text;
}

function questionFor(questionId: string): QuizQuestion {
  const question = authoredBundle.questions.getById(questionId);
  if (question === undefined) {
    throw new Error(`Authored question '${questionId}' is missing.`);
  }
  return question;
}

function wrongAnswer(question: QuizQuestion): string {
  const option = question.correctOptionIds[0];
  if (option === undefined) {
    throw new Error(`Question '${question.id}' has no correct option.`);
  }
  return `answer ${((option + 1) % question.options.length) + 1}`;
}

function finishWithWrongAnswers(
  game: Game,
  storage: AuthoredFixture['storage'],
): void {
  for (let guard = 0; guard < 10; guard += 1) {
    const saved = readSave(game, storage).dto.state;
    const quizId = saved.quiz.activeQuizId;
    if (quizId === undefined) return;
    const questionId = saved.quiz.questionIds[saved.quiz.index];
    if (questionId === undefined) {
      throw new Error('An active quiz must have a current question.');
    }
    game.submit(wrongAnswer(questionFor(questionId)));
  }
  throw new Error(
    'The quiz did not finish within its authored question count.',
  );
}

// A state representing "quiz 1 has failed, and its hint is still visible".
// Both hint records are persisted; only the transient VIEW may be cleared.
function retryState(
  hints: GameStateDto['hints'] = STALE_HINTS,
): ReturnType<typeof authoredState> {
  return authoredState({
    roomId: 'room-switch-gallery',
    progress: [switchyardProgress()],
    quizAttempts: { 'quiz-relay-prologue': 1 },
    hints,
    npcs: {
      [ENGINEER_ID]: authoredNpc(ENGINEER_ID, {
        stateId: 'actorstate-ready',
        activeNodeId: 'node-engineer-rehearsal',
      }),
    },
  });
}

function retryFixture(
  hints: GameStateDto['hints'] = STALE_HINTS,
): AuthoredFixture {
  return authoredGame({
    state: retryState(hints),
    overrides: {
      resolve: () => ({
        kind: 'ask',
        actorId: ENGINEER_ID,
        topic: 'switch-to-bit',
      }),
    },
  });
}

function hintCounters(dto: GameStateDto): Readonly<Record<string, number>> {
  return Object.fromEntries(
    Object.entries(dto.counters).filter(
      ([key]) =>
        key.startsWith('hints-shown:') || key.startsWith('failed-attempts:'),
    ),
  );
}

function staleHintGame(): AuthoredFixture {
  return authoredGame({
    state: authoredState({
      roomId: 'room-relay-hall',
      progress: [switchyardProgress()],
      hints: { 'hint-bin-values': { levelsShown: [1], lastShownTurn: 1 } },
    }),
  });
}

afterEach(() => {
  restoreDocument();
});

describe('ENG-HINTRETRY-01: hint delivery and quiz failure (hints.md §3, §5; combat.md §3)', () => {
  it('E-HINTRETRY-01: a hint during quiz 1 emits both canonical events and persists the shown level', () => {
    const { game, storage, bus } = authoredGame({
      state: authoredState({
        roomId: 'room-relay-hall',
        progress: [switchyardProgress()],
        quiz: {
          activeQuizId: 'quiz-relay-types',
          questionIds: [
            ...(authoredBundle.quizzes.getById('quiz-relay-types')
              ?.questionIds ?? []),
          ],
          index: 0,
          correctCount: 0,
          answers: [],
        },
        counters: { 'turns-since:puzzle-bin-the-values': 3 },
      }),
    });

    const batch = game.submit('hint');

    expect(batch).toContainEqual({
      type: 'hint-shown',
      hintId: 'hint-bin-values',
      level: 1,
      text: authoredLevelOneHintText('hint-bin-values'),
    });
    expect(batch).toContainEqual({
      type: 'hint-penalty-applied',
      hintId: 'hint-bin-values',
      delta: 0,
    });
    const saved = readSave(game, storage).dto.state;
    expect(saved.hints['hint-bin-values']).toEqual({
      levelsShown: [1],
      lastShownTurn: game.getViewData().turn,
    });
    expect(bus.batches.at(-1)).toEqual(batch);
  });

  it('UI-HINTRETRY-01: the delivered hint is visible in view data and in the HintPanel', () => {
    installFakeDocument();
    const { game } = authoredGame({
      state: authoredState({
        roomId: 'room-relay-hall',
        progress: [switchyardProgress()],
        quiz: {
          activeQuizId: 'quiz-relay-types',
          questionIds: [
            ...(authoredBundle.quizzes.getById('quiz-relay-types')
              ?.questionIds ?? []),
          ],
          index: 0,
          correctCount: 0,
          answers: [],
        },
        counters: { 'turns-since:puzzle-bin-the-values': 3 },
      }),
    });

    game.submit('hint');

    const expected = {
      hintId: 'hint-bin-values',
      level: 1,
      text: authoredLevelOneHintText('hint-bin-values'),
    };
    expect(game.getViewData().hints).toContainEqual(expected);
    const panel = new HintPanel();
    panel.refresh(game.getViewData());
    expect(panel.element.hidden).toBe(false);
    expect(panel.element.textContent).toContain(expected.text);
  });

  it('C-HINTRETRY-01: a failed quiz ends with passed false and applies only the authored fail effects', () => {
    const initial = authoredState({
      roomId: 'room-archive-loft',
      progress: [
        switchyardProgress({
          completedTopics: ['data-types'],
          earnedScore: 2,
        }),
      ],
      quiz: {
        activeQuizId: 'quiz-relay-compression',
        questionIds: [
          ...(authoredBundle.quizzes.getById('quiz-relay-compression')
            ?.questionIds ?? []),
        ],
        index: 0,
        correctCount: 0,
        answers: [],
      },
      player: {
        position: {
          worldId: 'world-wjec-gcse-computer-science-2025-spec',
          areaId: 'area-1-2-1-data-representation',
          roomId: 'room-archive-loft',
        },
        inventory: [],
        lives: 3,
      },
    });
    const { game, storage, bus } = authoredGame({ state: initial });
    const before = readSave(game, storage).dto.state;
    bus.batches.length = 0;

    finishWithWrongAnswers(game, storage);

    const ended = bus.batches
      .flat()
      .find((event) => event.type === 'quiz-ended');
    expect(ended).toMatchObject({
      type: 'quiz-ended',
      quizId: 'quiz-relay-compression',
      passed: false,
    });
    const after = readSave(game, storage).dto.state;
    expect(after.quiz).not.toHaveProperty('activeQuizId');
    expect(after.quiz.index).toBe(0);
    expect(after.quiz.correctCount).toBe(0);
    expect(after.quiz.answers).toEqual([]);
    expect(after.player.lives).toBe(before.player.lives - 1);
    expect(after.player.position.roomId).toBe('room-relay-hall');
    expect(after.progress[0]?.completedTopics).toEqual(['data-types']);
  });
});

describe('ENG-HINTRETRY-01: retry seam (combat.md §3, §5; hints.md §3, §4)', () => {
  it('C-HINTRETRY-02: quiz-started for a retry clears the stale hint from the view only', () => {
    const { game, storage, bus } = retryFixture();
    const before = readSave(game, storage).dto.state;
    expect(game.getViewData().hints).toContainEqual({
      hintId: 'hint-tally-carries',
      level: 1,
      text: authoredLevelOneHintText('hint-tally-carries'),
    });
    bus.batches.length = 0;

    const batch = game.submit('ask engineer about switch-to-bit');

    expect(batch).toContainEqual({
      type: 'quiz-started',
      quizId: 'quiz-relay-prologue',
      actorId: ENGINEER_ID,
    });
    expect(game.getViewData().hints).toEqual([]);
    const after = readSave(game, storage).dto.state;
    expect(after.hints).toEqual(before.hints);
    expect(hintCounters(after)).toEqual(hintCounters(before));
  });

  it('UI-HINTRETRY-02: the retry renders no hint until a fresh hint-shown arrives', () => {
    installFakeDocument();
    // Only quiz 1's hint is visible immediately before the retry, so the
    // panel precondition is unambiguous.
    const { game, storage } = retryFixture({
      'hint-bin-values': { levelsShown: [1], lastShownTurn: 1 },
    });
    const before = readSave(game, storage).dto.state;
    const panel = new HintPanel();
    panel.refresh(game.getViewData());
    expect(panel.element.hidden).toBe(false);
    expect(panel.element.textContent).toContain(
      authoredLevelOneHintText('hint-bin-values'),
    );

    game.submit('ask engineer about switch-to-bit');
    panel.refresh(game.getViewData());

    expect(panel.element.hidden).toBe(true);
    expect(panel.element.textContent).toBe('');
    expect(readSave(game, storage).dto.state.hints).toEqual(before.hints);
  });

  it('E-HINTRETRY-02: a fresh hint in quiz 2 emits the normal events after the retry', () => {
    const state = authoredState({
      roomId: 'room-relay-hall',
      progress: [switchyardProgress()],
      flags: {
        'quiz-passed:quiz-relay-prologue': true,
        'master-set': true,
      },
      quizAttempts: { 'quiz-relay-types': 1 },
      hints: { 'hint-tally-carries': { levelsShown: [1], lastShownTurn: 1 } },
      counters: { 'turns-since:puzzle-bin-the-values': 3 },
      npcs: {
        [WARDEN_ID]: authoredNpc(WARDEN_ID, {
          stateId: 'actorstate-ready',
          activeNodeId: 'node-warden-types',
        }),
      },
    });
    const retryRaw = 'ask warden about data types';
    const { game, storage } = authoredGame({
      state,
      overrides: {
        resolve: (raw) =>
          raw === retryRaw
            ? { kind: 'ask', actorId: WARDEN_ID, topic: 'data-types' }
            : resolveGameCommand(raw, state, authoredBundle),
      },
    });

    const retry = game.submit(retryRaw);
    expect(retry).toContainEqual(
      expect.objectContaining({
        type: 'quiz-started',
        quizId: 'quiz-relay-types',
      }),
    );
    expect(game.getViewData().hints).toEqual([]);

    const batch = game.submit('hint');

    expect(batch).toContainEqual({
      type: 'hint-shown',
      hintId: 'hint-bin-values',
      level: 1,
      text: authoredLevelOneHintText('hint-bin-values'),
    });
    expect(batch).toContainEqual({
      type: 'hint-penalty-applied',
      hintId: 'hint-bin-values',
      delta: 0,
    });
    expect(game.getViewData().hints).toContainEqual({
      hintId: 'hint-bin-values',
      level: 1,
      text: authoredLevelOneHintText('hint-bin-values'),
    });
    const saved = readSave(game, storage).dto.state;
    expect(saved.hints['hint-tally-carries']).toEqual({
      levelsShown: [1],
      lastShownTurn: 1,
    });
    expect(saved.hints['hint-bin-values']?.levelsShown).toEqual([1]);
  });

  it('S-HINTRETRY-01: the clear touches no persisted HintStateDto entry', () => {
    const { game, storage } = retryFixture();
    const before = readSave(game, storage).dto.state;

    game.submit('ask engineer about switch-to-bit');

    const after = readSave(game, storage).dto.state;
    expect(after.hints).toEqual(before.hints);
    expect(after.hints['hint-bin-values']).toEqual(
      before.hints['hint-bin-values'],
    );
    expect(hintCounters(after)).toEqual(hintCounters(before));
    expect(game.getViewData().hints).toEqual([]);
  });

  it('C-HINTRETRY-03: a blocked retry emits a message, starts nothing and leaves the hint view intact', () => {
    const baseQuiz = authoredBundle.quizzes.getById('quiz-relay-types');
    if (baseQuiz === undefined) {
      throw new Error('The authored data-types quiz is missing.');
    }
    const limitedBundle: ContentBundle = {
      ...authoredBundle,
      quizzes: catalogueOf([{ ...baseQuiz, attemptsAllowed: 2 }]),
    };
    const { game, storage, bus } = authoredGame({
      bundle: limitedBundle,
      state: authoredState({
        roomId: 'room-relay-hall',
        progress: [switchyardProgress()],
        quizAttempts: { 'quiz-relay-types': 2 },
        hints: { 'hint-bin-values': { levelsShown: [1], lastShownTurn: 1 } },
      }),
      overrides: {
        dispatch: () => [
          {
            kind: 'start-quiz',
            quizId: 'quiz-relay-types',
            actorId: WARDEN_ID,
          },
        ],
      },
    });
    const before = readSave(game, storage).dto.state;
    const beforeView = game.getViewData().hints;
    expect(beforeView).toHaveLength(1);
    bus.batches.length = 0;

    const batch = game.submit('look');

    expect(messageTexts(batch).some((text) => text.trim() !== '')).toBe(true);
    expect(eventTypes(batch)).not.toContain('quiz-started');
    expect(
      bus.batches.some((events) =>
        events.some((event) => event.type === 'quiz-started'),
      ),
    ).toBe(false);
    const after = readSave(game, storage).dto.state;
    expect(after.quizAttempts).toEqual(before.quizAttempts);
    expect(after.quiz).toEqual(before.quiz);
    expect(after.hints).toEqual(before.hints);
    expect(game.getViewData().hints).toEqual(beforeView);
  });

  it('S-HINTRETRY-02: newGame, continueGame and restart still clear transient views', () => {
    const fresh = staleHintGame();
    expect(fresh.game.getViewData().hints).toHaveLength(1);
    fresh.game.newGame();
    expect(fresh.game.getViewData().hints).toEqual([]);

    const continued = staleHintGame();
    expect(continued.game.getViewData().hints).toHaveLength(1);
    const saved = readSave(continued.game, continued.storage).dto.state;
    continued.game.continueGame(makeEnvelope({ ...saved, hints: {} }));
    expect(continued.game.getViewData().hints).toEqual([]);

    const restarted = staleHintGame();
    expect(restarted.game.getViewData().hints).toHaveLength(1);
    restarted.game.restart();
    expect(restarted.game.getViewData().hints).toEqual([]);
  });
});
