// Red tests for quiz handoff and the actor-match guard (plan §5 item 1 and
// §5d C-13; matrix C-10, C-13). The session survives a start-quiz, and
// end-quiz closes it only when the quiz actor owns the session.
import { describe, expect, it } from 'vitest';
import { createEffectApplier } from '../../src/core/effects/EffectApplier';
import type { GameEvent } from '../../src/core/events/GameEvent';
import type { ContentBundle } from '../../src/content/ContentBundle';
import { topic } from '../fixtures/npcs';
import {
  conversationOf,
  DEFAULT_TOPIC_ID,
  FIRST_ACTOR_ID,
  FIRST_ALIAS,
  INITIAL_STATE_ID,
  PRESENTATION_STATE_ID,
  QUIZ_TOPIC_ID,
  SECOND_ACTOR_ID,
  seedConversation,
  sessionBundle,
  sessionGame,
  sessionState,
} from '../fixtures/conversationSession';
import { catalogueOf, FakeRandom } from '../fixtures/persistence';

const QUIZ_ID = 'quiz-1';
const QUESTION_ID = 'q-fixture-1';

function quizBundle(): ContentBundle {
  return {
    ...sessionBundle({
      topics: [
        topic({
          id: QUIZ_TOPIC_ID,
          match: { kind: 'askTell', objectIds: [QUIZ_TOPIC_ID] },
          responses: ['The fixture speaker offers a check.'],
          strategy: { kind: 'sequence' },
          effects: [
            { kind: 'start-quiz', quizId: QUIZ_ID, actorId: FIRST_ACTOR_ID },
          ],
        }),
        topic({
          id: DEFAULT_TOPIC_ID,
          match: { kind: 'askTell', objectIds: [] },
          responses: ['The fixture speaker waits.'],
          strategy: { kind: 'sequence' },
        }),
      ],
    }),
    questions: catalogueOf([
      {
        id: QUESTION_ID,
        prompt: 'Fixture question?',
        options: ['first', 'second'],
        correctOptionIds: [0],
        explanation: 'Fixture explanation.',
      },
    ]),
    quizzes: catalogueOf([
      {
        id: QUIZ_ID,
        actorId: FIRST_ACTOR_ID,
        topicId: QUIZ_TOPIC_ID,
        score: 0,
        questionIds: [QUESTION_ID],
        passMark: 1,
        onPass: [],
        onFail: [],
      },
    ]),
  };
}

function quizState(actorId: string): ReturnType<typeof sessionState> {
  return seedConversation(
    sessionState({
      dtoOverrides: {
        quiz: {
          activeQuizId: QUIZ_ID,
          questionIds: [QUESTION_ID],
          index: 0,
          correctCount: 0,
          answers: [],
        },
        npcs: {
          [FIRST_ACTOR_ID]: {
            stateId: PRESENTATION_STATE_ID,
            knownTopics: [],
            inventory: [],
            topicUses: {},
          },
          [SECOND_ACTOR_ID]: {
            stateId: PRESENTATION_STATE_ID,
            knownTopics: [],
            inventory: [],
            topicUses: {},
          },
        },
      },
    }),
    actorId,
  );
}

function endedFor(events: readonly GameEvent[], actorId: string): GameEvent[] {
  return events.filter(
    (event) => event.type === 'conversation-ended' && event.actorId === actorId,
  );
}

function applyEndQuiz(
  bundle: ContentBundle,
  state: ReturnType<typeof sessionState>,
) {
  const applier = createEffectApplier(state, {
    random: new FakeRandom([0]),
    bundle,
  });
  return applier.apply({
    kind: 'end-quiz',
    quizId: QUIZ_ID,
    passed: true,
    reason: 'fixture pass',
  });
}

describe('quiz handoff (npcs.md §6, application-and-ui.md §7.2)', () => {
  it('C-10: a start-quiz keeps the session open and suppresses only the numbered menu', () => {
    const bundle = quizBundle();
    const state = sessionState();
    const { game } = sessionGame({ bundle, state });
    game.submit(`talk ${FIRST_ALIAS}`);

    game.submit('1');

    expect(conversationOf(state)?.actorId).toBe(FIRST_ACTOR_ID);
    expect(state.quiz.activeQuizId).toBe(QUIZ_ID);
    expect(game.getViewData().activeQuiz?.quizId).toBe(QUIZ_ID);
    expect(game.getViewData().conversation?.actorId).toBe(FIRST_ACTOR_ID);
    expect(game.getViewData().conversation?.options).toEqual([]);
  });

  it('C-10: end-quiz closes the session for its actor and keeps the documented reset', () => {
    const bundle = quizBundle();
    const state = quizState(FIRST_ACTOR_ID);

    const events = applyEndQuiz(bundle, state);

    expect(endedFor(events, FIRST_ACTOR_ID)).toHaveLength(1);
    expect(conversationOf(state)).toBeUndefined();
    expect(state.npcs[FIRST_ACTOR_ID]?.stateId).toBe(INITIAL_STATE_ID);
    expect(events).toContainEqual({
      type: 'actor-state-changed',
      actorId: FIRST_ACTOR_ID,
      stateId: INITIAL_STATE_ID,
    });
  });

  it('C-13: end-quiz for another actor leaves the session open and still resets the quiz actor', () => {
    const bundle = quizBundle();
    const state = quizState(SECOND_ACTOR_ID);

    const events = applyEndQuiz(bundle, state);

    expect(endedFor(events, SECOND_ACTOR_ID)).toEqual([]);
    expect(conversationOf(state)?.actorId).toBe(SECOND_ACTOR_ID);
    expect(state.npcs[FIRST_ACTOR_ID]?.stateId).toBe(INITIAL_STATE_ID);
    expect(events).toContainEqual({
      type: 'actor-state-changed',
      actorId: FIRST_ACTOR_ID,
      stateId: INITIAL_STATE_ID,
    });
  });
});
