// Win-gate partitioning contracts from application-and-ui.md §11 condition 2 as
// amended: only a quiz whose topic is in the win set gates game-won. A quiz
// mapped to any other topic is optional even when it has questions.
import { describe, expect, it } from 'vitest';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { Quiz } from '../../src/core/combat/Quiz';
import type { QuizQuestion } from '../../src/core/combat/QuizQuestion';
import type { GameEvent } from '../../src/core/events/GameEvent';
import type { GameState } from '../../src/core/GameState';
import type { SpecTopic } from '../../src/core/scoring/SpecTopic';
import {
  catalogueOf,
  loadSession,
  makeBundle,
  makeRuntimeState,
  makeStateDto,
  makeTopic,
} from '../fixtures/persistence';

const WORLD_ID = 'world-stub';
const AREA_ID = 'area-stub';
const COVERED_TOPIC_ID = 'topic-1';
const COVERED_QUIZ_ID = 'quiz-win-gate';
const COVERED_QUESTION_ID = 'question-win-gate';
const OPTIONAL_TOPIC_ID = 'topic-tutorial';
const OPTIONAL_QUIZ_ID = 'quiz-assistance-orientation';
const OPTIONAL_QUESTION_ID = 'question-orientation';

const winGateQuestion: QuizQuestion = {
  id: COVERED_QUESTION_ID,
  prompt: 'What does the win gate check?',
  options: ['The win set', 'Every quiz'],
  correctOptionIds: [0],
  explanation: 'Only quizzes in the win set are required.',
};

const orientationQuestion: QuizQuestion = {
  id: OPTIONAL_QUESTION_ID,
  prompt: 'Which control moves you?',
  options: ['The arrow keys', 'Nothing'],
  correctOptionIds: [0],
  explanation: 'The arrow keys move you.',
};

function makeQuiz(
  id: string,
  topicId: string,
  questionIds: readonly string[],
): Quiz {
  return {
    id,
    actorId: 'npc-1',
    topicId,
    score: 0,
    questionIds,
    passMark: 1,
    onPass: [],
    onFail: [],
  };
}

function coveredState(
  flags: Readonly<Record<string, boolean>> = {},
): GameState {
  return makeRuntimeState(
    makeStateDto({
      flags,
      progress: [
        {
          worldId: WORLD_ID,
          areaId: AREA_ID,
          visitedRooms: [],
          completedTopics: [COVERED_TOPIC_ID],
          earnedScore: 4,
          maxScore: 10,
        },
      ],
    }),
  );
}

function coveredBundle(): ContentBundle {
  return {
    ...makeBundle({ topics: [makeTopic()] }),
    quizzes: catalogueOf([
      makeQuiz(COVERED_QUIZ_ID, COVERED_TOPIC_ID, [COVERED_QUESTION_ID]),
    ]),
    questions: catalogueOf([winGateQuestion]),
  };
}

function optionalBundle(tutorial: Partial<SpecTopic>): ContentBundle {
  return {
    ...makeBundle({
      topics: [
        makeTopic(),
        makeTopic({ id: OPTIONAL_TOPIC_ID, title: 'Tutorial', ...tutorial }),
      ],
    }),
    quizzes: catalogueOf([
      makeQuiz(COVERED_QUIZ_ID, COVERED_TOPIC_ID, [COVERED_QUESTION_ID]),
      makeQuiz(OPTIONAL_QUIZ_ID, OPTIONAL_TOPIC_ID, [OPTIONAL_QUESTION_ID]),
    ]),
    questions: catalogueOf([winGateQuestion, orientationQuestion]),
  };
}

function gameWins(batch: readonly GameEvent[]): readonly GameEvent[] {
  return batch.filter((event) => event.type === 'game-won');
}

describe('optional quiz win gate', () => {
  it('W7QW-01: a covered-topic quiz with questions withholds game-won until passed', async () => {
    const state = coveredState();
    const session = await loadSession(state, coveredBundle());

    const batch = session.observe([]);

    expect(gameWins(batch)).toHaveLength(0);
    expect(batch.some((event) => event.type === 'game-over')).toBe(false);
    expect(state.status).toBe('playing');
    expect(state.player.lives).toBe(3);
    expect(state.flags[`quiz-passed:${COVERED_QUIZ_ID}`]).toBeUndefined();
    expect(state.turn).toBe(4);
    expect(state.score).toBe(4);
    expect(state.progress[0]?.completedTopics).toEqual([COVERED_TOPIC_ID]);
  });

  it('W7QW-02: a same-batch quiz-ended with passed true releases the win for a covered-topic quiz', async () => {
    const state = coveredState();
    const session = await loadSession(state, coveredBundle());

    const batch = session.observe([
      {
        type: 'quiz-ended',
        quizId: COVERED_QUIZ_ID,
        passed: true,
        reason: 'test pass',
      },
    ]);

    const wins = gameWins(batch);
    expect(wins).toHaveLength(1);
    expect(wins[0]).toEqual({ type: 'game-won', finalScore: 4 });
    expect(state.status).toBe('won');
    expect(batch.some((event) => event.type === 'conversation-ended')).toBe(
      false,
    );
    expect(state.flags[`quiz-passed:${COVERED_QUIZ_ID}`]).toBeUndefined();
  });

  it('W7QW-03: a persisted quiz-passed flag releases the win for a covered-topic quiz', async () => {
    const state = coveredState({
      [`quiz-passed:${COVERED_QUIZ_ID}`]: true,
    });
    const session = await loadSession(state, coveredBundle());

    const first = session.observe([]);
    const wins = gameWins(first);
    expect(wins).toHaveLength(1);
    expect(wins[0]).toEqual({ type: 'game-won', finalScore: 4 });
    expect(state.status).toBe('won');

    const second = session.observe([]);
    expect(gameWins(second)).toHaveLength(0);
  });

  it('W7QW-04a: an in progress tutorial quiz with questions does not withhold the win', async () => {
    const state = coveredState({
      [`quiz-passed:${COVERED_QUIZ_ID}`]: true,
    });
    const session = await loadSession(
      state,
      optionalBundle({
        status: 'in progress',
        evidence: 'The ward is a non-assessed controls tutorial.',
      }),
    );

    const batch = session.observe([]);

    const wins = gameWins(batch);
    expect(wins).toHaveLength(1);
    expect(wins[0]).toEqual({ type: 'game-won', finalScore: 4 });
    expect(state.status).toBe('won');
    expect(state.flags[`quiz-passed:${OPTIONAL_QUIZ_ID}`]).toBeUndefined();
    expect(state.quizAttempts[OPTIONAL_QUIZ_ID]).toBeUndefined();
  });

  it('W7QW-04b: a not started topic quiz with no evidence does not withhold the win', async () => {
    const state = coveredState({
      [`quiz-passed:${COVERED_QUIZ_ID}`]: true,
    });
    const session = await loadSession(
      state,
      optionalBundle({ status: 'not started', evidence: '' }),
    );

    const batch = session.observe([]);

    const wins = gameWins(batch);
    expect(wins).toHaveLength(1);
    expect(wins[0]).toEqual({ type: 'game-won', finalScore: 4 });
    expect(state.status).toBe('won');
    expect(state.flags[`quiz-passed:${OPTIONAL_QUIZ_ID}`]).toBeUndefined();
    expect(state.quizAttempts[OPTIONAL_QUIZ_ID]).toBeUndefined();
  });

  it('W7QW-04c: a covered topic with empty evidence does not gate the win', async () => {
    const state = coveredState({
      [`quiz-passed:${COVERED_QUIZ_ID}`]: true,
    });
    const session = await loadSession(
      state,
      optionalBundle({ status: 'covered', evidence: '' }),
    );

    const batch = session.observe([]);

    const wins = gameWins(batch);
    expect(wins).toHaveLength(1);
    expect(wins[0]).toEqual({ type: 'game-won', finalScore: 4 });
    expect(state.status).toBe('won');
    expect(state.flags[`quiz-passed:${OPTIONAL_QUIZ_ID}`]).toBeUndefined();
    expect(state.quizAttempts[OPTIONAL_QUIZ_ID]).toBeUndefined();
  });
});
