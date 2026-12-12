// Guard fixture cards for the player-facing guard test (PF-17). The scene
// carries one entry of every card kind, conditions, authoring blocks and a
// quiz so the guard can prove no metadata token or card ID leaks. The prose
// avoids all five guard tokens and every declared ID.
import { MemoryContentIo } from './contentToolchain';
import type { Data } from './questRender';
import {
  ACTOR_KEEPER,
  GUARD_ACTOR_NAME,
  GUARD_EXIT_BLOCKED,
  GUARD_HAZARD_REASON,
  GUARD_HINT_LATER_TEXT,
  GUARD_HINT_TEXT,
  GUARD_ITEM_NAME,
  GUARD_ITEM_TEXT,
  GUARD_ITEM_VARIANT_TEXT,
  GUARD_PROMPT,
  GUARD_PUZZLE_MESSAGE,
  GUARD_QUIZ_FAIL_TEXT,
  GUARD_QUIZ_PASS_TEXT,
  GUARD_TALLY_SLIP_TEXT,
  GUARD_REPLY,
  GUARD_ROOM_TEXT,
  GUARD_SCENERY_NAME,
  GUARD_SCENERY_TEXT,
  GUARD_SCENERY_VARIANT_TEXT,
  GUARD_STATE_TEXT,
  GUARD_TOPIC_MESSAGE,
  GUARD_TRACE_TEXT,
  FLAG_ROSTER_READ,
  HAZARD_DRAFT,
  HINTS_PATH,
  HAZARDS_PATH,
  HINT_NUDGE,
  ITEM_TOKEN,
  ITEM_TALLY_SLIP,
  NODE_BRIEFING,
  NPCS_PATH,
  PUZZLE_TALLY,
  PUZZLES_PATH,
  QUESTION_ONE,
  QUESTION_TWO,
  QUESTS_PATH,
  QUEST_GUARD,
  QUIZ_CHECK,
  QUIZZES_PATH,
  ROOM_ANNEX,
  ROOM_GUARD,
  ROOMS_PATH,
  SCENERY_NOTICE,
  SPEC_TOPIC,
  SPEC_TOPICS_PATH,
  STATE_READY,
  STRIP_AREA_ID,
  TOPIC_BRIEFING,
  areaDefinition,
  ioOf,
  questsCard,
  serialise,
  specTopicsCard,
  worldsCard,
} from './questRenderPlayerFacingStripData';

function guardRoomsCard(): Data {
  return {
    kind: 'area',
    areaId: STRIP_AREA_ID,
    status: 'draft',
    topicIds: [SPEC_TOPIC],
    definition: areaDefinition(ROOM_GUARD),
    worlds: worldsCard(),
    rooms: [
      {
        id: ROOM_GUARD,
        title: 'The Guard Room',
        description: GUARD_ROOM_TEXT,
        exits: [
          {
            direction: 'east',
            targetRoomId: ROOM_ANNEX,
            conditions: [{ kind: 'flag-set', flag: FLAG_ROSTER_READ }],
            blockedText: GUARD_EXIT_BLOCKED,
            stateText: { barred: 'Barred until the roster is read' },
          },
        ],
        scenery: [
          {
            id: SCENERY_NOTICE,
            aliases: [GUARD_SCENERY_NAME, 'printed notice'],
            description: {
              default: GUARD_SCENERY_TEXT,
              variants: [
                {
                  when: { kind: 'flag-set', flag: FLAG_ROSTER_READ },
                  text: GUARD_SCENERY_VARIANT_TEXT,
                },
              ],
            },
          },
        ],
        score: 0,
      },
      {
        id: ROOM_ANNEX,
        title: 'The Annex',
        description: 'A spare annex waits beyond the door.',
        exits: [],
        score: 0,
      },
    ],
    items: [
      {
        id: ITEM_TOKEN,
        name: GUARD_ITEM_NAME,
        aliases: ['token'],
        portable: true,
        description: {
          default: GUARD_ITEM_TEXT,
          variants: [
            {
              when: { kind: 'flag-set', flag: FLAG_ROSTER_READ },
              text: GUARD_ITEM_VARIANT_TEXT,
            },
          ],
        },
        initialRoom: ROOM_GUARD,
      },
      {
        id: ITEM_TALLY_SLIP,
        name: 'tally slip',
        description: GUARD_TALLY_SLIP_TEXT,
        initialRoom: ROOM_GUARD,
      },
    ],
  };
}

function guardNpcsCard(): Data {
  return {
    kind: 'npc',
    areaId: STRIP_AREA_ID,
    status: 'draft',
    topicIds: [SPEC_TOPIC],
    actors: [
      {
        id: ACTOR_KEEPER,
        displayName: GUARD_ACTOR_NAME,
        aliases: ['keeper'],
        initialStateId: STATE_READY,
      },
    ],
    actorStates: [{ id: STATE_READY, stateDesc: GUARD_STATE_TEXT }],
    conversationTopics: [
      {
        id: TOPIC_BRIEFING,
        actorId: ACTOR_KEEPER,
        match: { kind: 'askTell', objectIds: [SPEC_TOPIC] },
        isActive: { kind: 'in-room', roomId: ROOM_GUARD },
        responses: [GUARD_REPLY],
        strategy: { kind: 'once' },
        effects: [{ kind: 'message', text: GUARD_TOPIC_MESSAGE }],
        prompt: GUARD_PROMPT,
      },
    ],
    conversationNodes: [
      {
        id: NODE_BRIEFING,
        actorId: ACTOR_KEEPER,
        isSticky: false,
        topicIds: [TOPIC_BRIEFING],
        defaultTopicId: TOPIC_BRIEFING,
      },
    ],
  };
}

function guardQuizzesCard(): Data {
  return {
    kind: 'quiz',
    areaId: STRIP_AREA_ID,
    status: 'draft',
    topicIds: [SPEC_TOPIC],
    quizzes: [
      {
        id: QUIZ_CHECK,
        actorId: ACTOR_KEEPER,
        topicId: SPEC_TOPIC,
        score: 1,
        questionIds: [QUESTION_ONE, QUESTION_TWO],
        passMark: 1,
        onPass: [
          { kind: 'message', text: GUARD_QUIZ_PASS_TEXT },
          {
            kind: 'set-flag',
            flag: `quiz-passed:${QUIZ_CHECK}`,
            value: true,
          },
        ],
        onFail: [
          { kind: 'message', text: GUARD_QUIZ_FAIL_TEXT },
          {
            kind: 'change-lives',
            delta: -1,
            reason: 'A wrong answer costs a life.',
          },
        ],
      },
    ],
    questions: [
      {
        id: QUESTION_ONE,
        prompt: 'Which type holds a whole number?',
        options: ['integer', 'real'],
        correctOptionIds: [0],
        explanation: 'An integer is a whole number.',
      },
      {
        id: QUESTION_TWO,
        prompt: 'Which type holds text?',
        options: ['string', 'character'],
        correctOptionIds: [0],
        explanation: 'A string holds a sequence of characters.',
      },
    ],
  };
}

function guardPuzzlesCard(): Data {
  return {
    kind: 'puzzle',
    areaId: STRIP_AREA_ID,
    status: 'draft',
    topicIds: [SPEC_TOPIC],
    puzzles: [
      {
        id: PUZZLE_TALLY,
        topicId: SPEC_TOPIC,
        score: 1,
        requirements: [],
        onSolve: [
          { kind: 'message', text: GUARD_PUZZLE_MESSAGE },
          {
            kind: 'set-flag',
            flag: `tally-solved:${PUZZLE_TALLY}`,
            value: true,
          },
        ],
        dependsOn: [],
        authoring: { clues: ['The tally waits by the door.'] },
      },
    ],
  };
}

function guardHazardsCard(): Data {
  return {
    kind: 'hazard',
    areaId: STRIP_AREA_ID,
    status: 'draft',
    topicIds: [SPEC_TOPIC],
    hazards: [
      {
        id: HAZARD_DRAFT,
        trigger: { kind: 'on-room-enter', roomId: ROOM_GUARD },
        when: {
          kind: 'not',
          of: { kind: 'flag-set', flag: FLAG_ROSTER_READ },
        },
        effects: [
          {
            kind: 'change-lives',
            delta: -1,
            reason: GUARD_HAZARD_REASON,
          },
        ],
        once: true,
        authoring: { telegraph: GUARD_TRACE_TEXT },
      },
    ],
  };
}

function guardHintsCard(): Data {
  return {
    kind: 'hint',
    areaId: STRIP_AREA_ID,
    status: 'draft',
    topicIds: [SPEC_TOPIC],
    hintSequences: [
      {
        id: HINT_NUDGE,
        targets: [PUZZLE_TALLY, QUIZ_CHECK, TOPIC_BRIEFING],
        levels: [
          {
            level: 1,
            text: GUARD_HINT_TEXT,
            unlock: { kind: 'flag-set', flag: FLAG_ROSTER_READ },
          },
          {
            level: 2,
            text: GUARD_HINT_LATER_TEXT,
            unlock: { kind: 'flag-set', flag: FLAG_ROSTER_READ },
          },
        ],
        cooldownTurns: 2,
      },
    ],
  };
}

function guardQuest(): Data {
  const sharedReferences: Data = {
    items: [ITEM_TOKEN],
    scenery: [SCENERY_NOTICE],
    actors: [ACTOR_KEEPER],
    actorStates: [STATE_READY],
    topics: [TOPIC_BRIEFING],
    nodes: [NODE_BRIEFING],
  };
  return {
    id: QUEST_GUARD,
    title: 'The Guard Duty',
    premise: 'The roster waits unsigned.',
    goal: 'The roster is read.',
    outline: 'Read the roster and answer the check.',
    startingPoint: 'The player arrives in the guard room.',
    midpoint: 'The keeper reviews the roster.',
    payoff: 'The guard room stands ready.',
    room: ROOM_GUARD,
    specTopics: [SPEC_TOPIC],
    teaching: 'guard duty, synthetic fixture text',
    completesWith: QUIZ_CHECK,
    steps: [
      {
        id: 'step-guard-arrival',
        narrativePoint: 'startingPoint',
        outline: 'Arrive at the guard room.',
        refs: sharedReferences,
      },
      {
        id: 'step-guard-review',
        narrativePoint: 'midpoint',
        outline: 'Review the roster.',
        refs: {
          ...sharedReferences,
          items: [ITEM_TOKEN, ITEM_TALLY_SLIP],
          puzzles: [PUZZLE_TALLY],
          quizzes: [QUIZ_CHECK],
          hazards: [HAZARD_DRAFT],
          hints: [HINT_NUDGE],
        },
      },
    ],
  };
}

export function guardIo(): MemoryContentIo {
  const quests = questsCard(guardQuest());
  return ioOf([
    { path: ROOMS_PATH, text: serialise(guardRoomsCard()) },
    { path: NPCS_PATH, text: serialise(guardNpcsCard()) },
    { path: QUIZZES_PATH, text: serialise(guardQuizzesCard()) },
    { path: PUZZLES_PATH, text: serialise(guardPuzzlesCard()) },
    { path: HAZARDS_PATH, text: serialise(guardHazardsCard()) },
    { path: HINTS_PATH, text: serialise(guardHintsCard()) },
    { path: SPEC_TOPICS_PATH, text: serialise(specTopicsCard()) },
    { path: QUESTS_PATH, text: serialise(quests) },
  ]);
}
