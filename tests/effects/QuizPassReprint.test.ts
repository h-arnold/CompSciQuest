// Red tests for ROOM-VARIANT-REPRINT-03 rows -01 and -02. The final correct
// answer of a passing quiz must reprint the current room's post-pass block once
// through the `set-flag` write of `quiz-passed:<quizId>`. The seam is the real
// one: createQuizSystem().handle() emits `end-quiz` before the quiz's `onPass`
// effects, and createEffectApplier() applies each returned effect in order.
// Contract: docs/developer/shared-rules.md §3 L61-156 and §5 L180-311;
// docs/developer/application-and-ui.md §9 L1863-1929 and §6.1 L1067;
// docs/feature-plans/first-steps-guidance.md §Stale block after a flag change
// (2026-12-09) L1017-1042 and §Content: room guidance blocks → Style contract
// L26-44 (cited only, out of slice). Every collaborator is an in-memory fake;
// no browser, storage, clock, network or file system is read.
import { describe, expect, it } from 'vitest';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { RoomDefinition } from '../../src/content/RoomDefinition';
import type { Quiz } from '../../src/core/combat/Quiz';
import type { QuizQuestion } from '../../src/core/combat/QuizQuestion';
import { createQuizSystem } from '../../src/core/combat/QuizSystem';
import { lookHandler } from '../../src/core/commands/verbs/worldHandlers';
import { createEffectApplier } from '../../src/core/effects/EffectApplier';
import type { GameEvent } from '../../src/core/events/GameEvent';
import type { GameState } from '../../src/core/GameState';
import type { Condition } from '../../src/core/rules/Condition';
import type { TurnContext } from '../../src/core/TurnContext';
import {
  FIRST_ACTOR_ID,
  sessionBundle,
  sessionState,
} from '../fixtures/conversationSession';
import { catalogueOf, FakeRandom, makeTopic } from '../fixtures/persistence';

type RoomMessage = Extract<GameEvent, { type: 'message' }>;

// Fixture IDs are deliberately unlike authored IDs, so no test can pass by
// recognising a content ID. The two marker strings are fixture-owned room text,
// not a pin of authored card prose.
const WORLD_ID = 'world-qpr-records';
const AREA_ID = 'area-qpr-records';
const ROOM_ID = 'room-qpr-records';
const ANNEX_ID = 'room-qpr-annex';
const QUIZ_ID = 'qpr-orientation-check';
const UNCONSUMED_QUIZ_ID = 'qpr-unrelated-check';
const QUIZ_FLAG = `quiz-passed:${QUIZ_ID}`;
const UNCONSUMED_FLAG = `quiz-passed:${UNCONSUMED_QUIZ_ID}`;
const UNRELATED_FLAG = 'qpr-unrelated-flag';
const AUDIT_START_BLOCK = 'QPR-AUDIT-START-BLOCK';
const POST_PASS_BLOCK = 'QPR-POST-QUIZ-BLOCK';
const SPEC_TOPIC = makeTopic({ id: 'topic-qpr-spec' }, WORLD_ID, AREA_ID).topic;

// Four questions with distinct correct positions. The test always derives the
// answer from the current question, never from an authored or fixed order:
// LESSONS.md records that quiz questions are shuffled per attempt.
const QUESTIONS: readonly QuizQuestion[] = [
  {
    id: 'qpr-question-one',
    prompt: 'Which position is correct for the first question?',
    options: ['one-a', 'one-b', 'one-c'],
    correctOptionIds: [1],
    explanation: 'The second option is the first answer.',
  },
  {
    id: 'qpr-question-two',
    prompt: 'Which position is correct for the second question?',
    options: ['two-a', 'two-b', 'two-c'],
    correctOptionIds: [2],
    explanation: 'The third option is the second answer.',
  },
  {
    id: 'qpr-question-three',
    prompt: 'Which position is correct for the third question?',
    options: ['three-a', 'three-b', 'three-c'],
    correctOptionIds: [0],
    explanation: 'The first option is the third answer.',
  },
  {
    id: 'qpr-question-four',
    prompt: 'Which position is correct for the fourth question?',
    options: ['four-a', 'four-b', 'four-c'],
    correctOptionIds: [1],
    explanation: 'The second option is the fourth answer.',
  },
];
const QUESTION_IDS: readonly string[] = QUESTIONS.map(
  (question) => question.id,
);

// A `quiz-passed` leaf nested under `all` beside a `not` leaf, so the reprint's
// condition walk has to recurse through both kinds to find the changed fact.
const POST_PASS_WHEN: Condition = {
  kind: 'all',
  of: [
    { kind: 'not', of: { kind: 'flag-set', flag: UNRELATED_FLAG } },
    { kind: 'quiz-passed', quizId: QUIZ_ID },
  ],
};

function quizFor(id: string, flag: string): Quiz {
  return {
    id,
    actorId: FIRST_ACTOR_ID,
    topicId: SPEC_TOPIC.id,
    score: 0,
    questionIds: QUESTION_IDS,
    passMark: 3,
    onPass: [{ kind: 'set-flag', flag, value: true }],
    onFail: [],
  };
}

function rooms(): readonly RoomDefinition[] {
  return [
    {
      id: ROOM_ID,
      title: 'Records Office',
      description: {
        default: AUDIT_START_BLOCK,
        variants: [{ when: POST_PASS_WHEN, text: POST_PASS_BLOCK }],
      },
      exits: [
        { direction: 'north', targetRoomId: ANNEX_ID, preconditions: [] },
      ],
      entryEffects: [],
      score: 0,
    },
    {
      id: ANNEX_ID,
      title: 'Annex',
      description: 'The annex holds no guidance block.',
      exits: [{ direction: 'south', targetRoomId: ROOM_ID, preconditions: [] }],
      entryEffects: [],
      score: 0,
    },
  ];
}

function quizBundle(quizIds: readonly string[]): ContentBundle {
  const base = sessionBundle();
  return {
    ...base,
    worlds: catalogueOf([
      {
        id: WORLD_ID,
        name: 'Records World',
        areaIds: [AREA_ID],
        startAreaId: AREA_ID,
        lives: 3,
      },
    ]),
    areas: catalogueOf([
      {
        id: AREA_ID,
        worldId: WORLD_ID,
        name: 'Records Area',
        roomIds: [ROOM_ID, ANNEX_ID],
        startRoomId: ROOM_ID,
        lives: 3,
      },
    ]),
    rooms: catalogueOf(rooms()),
    quizzes: catalogueOf(quizIds.map((id) => quizFor(id, `quiz-passed:${id}`))),
    questions: catalogueOf(QUESTIONS),
    specTopics: {
      getById: (id: string) => (id === SPEC_TOPIC.id ? SPEC_TOPIC : undefined),
      getByRoomId: () => [SPEC_TOPIC],
      getByAreaId: (worldId: string, areaId: string) =>
        worldId === WORLD_ID && areaId === AREA_ID ? [SPEC_TOPIC] : [],
    },
  };
}

// Seed the attempt in its fixed order rather than letting startQuiz shuffle it.
function quizState(activeQuizId: string): GameState {
  return sessionState({
    dtoOverrides: {
      player: {
        position: { worldId: WORLD_ID, areaId: AREA_ID, roomId: ROOM_ID },
        inventory: [],
        lives: 3,
      },
      rooms: {
        [ROOM_ID]: { inventory: [] },
        [ANNEX_ID]: { inventory: [] },
      },
      quiz: {
        activeQuizId,
        questionIds: QUESTION_IDS,
        index: 0,
        correctCount: 0,
        answers: [],
      },
      progress: [
        {
          worldId: WORLD_ID,
          areaId: AREA_ID,
          visitedRooms: [],
          completedTopics: [],
          earnedScore: 0,
          maxScore: 10,
        },
      ],
    },
  });
}

// The expected reprint is the room-entry message `look` emits for the
// post-effect state, so the assertion pins the canonical shape rather than a
// hand-built copy of the room text (application-and-ui.md §6.1 and §9).
function lookMessageFor(bundle: ContentBundle, state: GameState): RoomMessage {
  const context: TurnContext = {
    turn: state.turn,
    state,
    bundle,
    random: new FakeRandom([0]),
    command: { kind: 'look' },
  };
  const [effect] = lookHandler({ kind: 'look' }, context);
  if (
    effect === undefined ||
    effect.kind !== 'message' ||
    effect.roomDescription !== true
  ) {
    throw new Error('Fixture: look must produce one room-description effect.');
  }
  return {
    type: 'message',
    text: effect.text,
    roomDescription: true,
    ...(effect.lines !== undefined && { lines: effect.lines }),
  };
}

function roomMessagesOf(events: readonly GameEvent[]): readonly RoomMessage[] {
  return events.filter(
    (event): event is RoomMessage =>
      event.type === 'message' && event.roomDescription === true,
  );
}

function soleEvent<T extends GameEvent['type']>(
  events: readonly GameEvent[],
  type: T,
  fields: Partial<Extract<GameEvent, { type: T }>>,
): number {
  const found = events.filter((event) => event.type === type);
  expect(found).toHaveLength(1);
  expect(found[0]).toMatchObject(fields);
  return events.findIndex((event) => event.type === type);
}

// Drive every answer with the real seam. Applying `end-quiz` before `onPass`
// is the bug: the ordering of `end-quiz` relative to the `set-flag` write must
// not be bypassed by issuing `end-quiz` directly.
function passQuiz(
  bundle: ContentBundle,
  state: GameState,
): readonly GameEvent[] {
  const quizSystem = createQuizSystem({ bundle });
  for (let answered = 0; answered <= QUESTIONS.length; answered += 1) {
    const questionId = state.quiz.questionIds[state.quiz.index];
    const question =
      questionId === undefined
        ? undefined
        : bundle.questions.getById(questionId);
    if (question === undefined) {
      throw new Error('Fixture: the active quiz has no current question.');
    }
    const correctOption = question.correctOptionIds[0];
    if (correctOption === undefined) {
      throw new Error('Fixture: the current question has no correct option.');
    }
    const effects = quizSystem.handle(
      { kind: 'answer', option: correctOption + 1 },
      state,
    );
    const applier = createEffectApplier(state, {
      bundle,
      random: new FakeRandom([0]),
    });
    // Only the final answer turn carries `end-quiz` and the onPass effects.
    // Earlier answers are driven for real but their events are not the turn
    // under assertion.
    const turnEvents: GameEvent[] = [];
    for (const effect of effects) turnEvents.push(...applier.apply(effect));
    if (effects.some((effect) => effect.kind === 'end-quiz')) {
      return turnEvents;
    }
  }
  throw new Error('Fixture: the passing quiz did not end.');
}

describe('ROOM-VARIANT-REPRINT-03 — set-flag writing a quiz-passed fact', () => {
  it('ROOM-VARIANT-REPRINT-03-01: the final correct answer reprints the post-pass room block once', () => {
    const bundle = quizBundle([QUIZ_ID]);
    const state = quizState(QUIZ_ID);
    expect(state.flags[QUIZ_FLAG]).not.toBe(true);
    const before = lookMessageFor(bundle, state);
    expect(before.text).toContain(AUDIT_START_BLOCK);

    const events = passQuiz(bundle, state);
    const reprints = roomMessagesOf(events);
    expect(reprints).toHaveLength(1);
    const reprint = reprints[0];
    if (reprint === undefined) {
      throw new Error('Fixture: the room-description event is missing.');
    }

    // The stale `end-quiz` reprint still carries the audit-start block; the
    // post-pass block is only available after the onPass set-flag is applied.
    expect(reprint.text).toContain(POST_PASS_BLOCK);
    expect(reprint.text).not.toContain(AUDIT_START_BLOCK);
    expect(reprint.roomDescription).toBe(true);
    expect(reprint.lines?.length).toBeGreaterThan(0);
    expect(reprint).toEqual(lookMessageFor(bundle, state));

    soleEvent(events, 'answer-evaluated', {
      quizId: QUIZ_ID,
      correct: true,
    });
    soleEvent(events, 'quiz-ended', { quizId: QUIZ_ID, passed: true });
    const flagIndex = soleEvent(events, 'flag-changed', {
      flag: QUIZ_FLAG,
      value: true,
    });
    expect(events.indexOf(reprint)).toBeGreaterThan(flagIndex);
  });

  it('ROOM-VARIANT-REPRINT-03-02: a passing quiz with an unconsumed fact emits no room text', () => {
    const bundle = quizBundle([QUIZ_ID, UNCONSUMED_QUIZ_ID]);
    const state = quizState(UNCONSUMED_QUIZ_ID);
    const before = lookMessageFor(bundle, state);
    expect(before.text).toContain(AUDIT_START_BLOCK);

    const events = passQuiz(bundle, state);

    expect(roomMessagesOf(events)).toEqual([]);
    expect(lookMessageFor(bundle, state)).toEqual(before);
    soleEvent(events, 'answer-evaluated', {
      quizId: UNCONSUMED_QUIZ_ID,
      correct: true,
    });
    soleEvent(events, 'quiz-ended', {
      quizId: UNCONSUMED_QUIZ_ID,
      passed: true,
    });
    soleEvent(events, 'flag-changed', {
      flag: UNCONSUMED_FLAG,
      value: true,
    });
  });
});
