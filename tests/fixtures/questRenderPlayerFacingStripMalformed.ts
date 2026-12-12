// Malformed-data fixture cards for PF-20: a topic with no prompt, nameless
// room, item, scenery, actor and actor state, and a marker whose ID does not
// resolve. The renderer must stay total and never fall back to an ID.
import { MemoryContentIo } from './contentToolchain';
import type { Data } from './questRender';
import {
  MALFORMED_ACTOR_CLERK,
  MALFORMED_ACTOR_NAMELESS,
  MALFORMED_CLERK_NAME,
  MALFORMED_FORM_TEXT,
  MALFORMED_ITEM_NAMED,
  MALFORMED_ITEM_NAMELESS,
  MALFORMED_ITEM_TEXT,
  MALFORMED_MISSING_ITEM,
  MALFORMED_NAMED_ROOM,
  MALFORMED_PUZZLE,
  MALFORMED_ROOM_NAMELESS,
  MALFORMED_ROOM_NOTICE,
  MALFORMED_ROOM_TEXT,
  MALFORMED_SCENERY_NAMELESS,
  MALFORMED_SCENERY_TEXT,
  MALFORMED_STATE_BLANK,
  MALFORMED_STATE_TEXT,
  MALFORMED_STATE_VISIBLE,
  MALFORMED_TOPIC,
  MALFORMED_TOPIC_REPLY,
  NPCS_PATH,
  PUZZLES_PATH,
  QUESTS_PATH,
  QUEST_MALFORMED,
  ROOMS_PATH,
  SPEC_TOPIC,
  SPEC_TOPICS_PATH,
  STRIP_AREA_ID,
  areaDefinition,
  ioOf,
  questsCard,
  serialise,
  specTopicsCard,
  worldsCard,
} from './questRenderPlayerFacingStripData';

function malformedRoomsCard(): Data {
  return {
    kind: 'area',
    areaId: STRIP_AREA_ID,
    status: 'draft',
    topicIds: [SPEC_TOPIC],
    definition: areaDefinition(MALFORMED_ROOM_NAMELESS),
    worlds: worldsCard(),
    rooms: [
      {
        id: MALFORMED_ROOM_NAMELESS,
        description: MALFORMED_ROOM_TEXT,
        exits: [],
        scenery: [
          {
            id: MALFORMED_SCENERY_NAMELESS,
            description: MALFORMED_SCENERY_TEXT,
          },
        ],
        score: 0,
      },
      {
        id: MALFORMED_ROOM_NOTICE,
        title: MALFORMED_NAMED_ROOM,
        description: `The notice begins: \${item:${MALFORMED_MISSING_ITEM}} and the ink holds.`,
        exits: [],
        score: 0,
      },
    ],
    items: [
      {
        id: MALFORMED_ITEM_NAMELESS,
        description: MALFORMED_ITEM_TEXT,
        initialRoom: MALFORMED_ROOM_NAMELESS,
      },
      {
        id: MALFORMED_ITEM_NAMED,
        name: 'printed form',
        description: MALFORMED_FORM_TEXT,
        initialRoom: MALFORMED_ROOM_NOTICE,
      },
    ],
  };
}

function malformedNpcsCard(): Data {
  return {
    kind: 'npc',
    areaId: STRIP_AREA_ID,
    status: 'draft',
    topicIds: [SPEC_TOPIC],
    actors: [
      {
        id: MALFORMED_ACTOR_NAMELESS,
        initialStateId: MALFORMED_STATE_VISIBLE,
      },
      {
        id: MALFORMED_ACTOR_CLERK,
        displayName: MALFORMED_CLERK_NAME,
      },
    ],
    actorStates: [
      {
        id: MALFORMED_STATE_VISIBLE,
        stateDesc: MALFORMED_STATE_TEXT,
      },
      { id: MALFORMED_STATE_BLANK },
    ],
    conversationTopics: [
      {
        id: MALFORMED_TOPIC,
        actorId: MALFORMED_ACTOR_CLERK,
        responses: [MALFORMED_TOPIC_REPLY],
        strategy: { kind: 'once' },
        effects: [],
      },
    ],
    conversationNodes: [],
  };
}

function malformedPuzzlesCard(): Data {
  return {
    kind: 'puzzle',
    areaId: STRIP_AREA_ID,
    status: 'draft',
    topicIds: [SPEC_TOPIC],
    puzzles: [
      {
        id: MALFORMED_PUZZLE,
        topicId: SPEC_TOPIC,
        score: 0,
        requirements: [],
        onSolve: [],
        dependsOn: [],
      },
    ],
  };
}

function malformedQuest(): Data {
  return {
    id: QUEST_MALFORMED,
    title: 'The Malformed Tour',
    premise: 'The cards are incomplete.',
    goal: 'The tour still renders.',
    outline: 'Walk two malformed scenes.',
    startingPoint: 'The player arrives without a room name.',
    midpoint: 'The player reads a broken notice.',
    payoff: 'The tour ends.',
    room: MALFORMED_ROOM_NAMELESS,
    specTopics: [SPEC_TOPIC],
    teaching: 'malformed data, synthetic fixture text',
    completesWith: MALFORMED_PUZZLE,
    steps: [
      {
        id: 'step-malformed-nameless',
        narrativePoint: 'startingPoint',
        outline: 'Enter the nameless room.',
        refs: {
          items: [MALFORMED_ITEM_NAMELESS],
          scenery: [MALFORMED_SCENERY_NAMELESS],
          actors: [MALFORMED_ACTOR_NAMELESS],
          actorStates: [MALFORMED_STATE_VISIBLE, MALFORMED_STATE_BLANK],
        },
      },
      {
        id: 'step-malformed-topic',
        narrativePoint: 'midpoint',
        outline: 'Read the broken notice.',
        room: MALFORMED_ROOM_NOTICE,
        refs: {
          items: [MALFORMED_ITEM_NAMED],
          actors: [MALFORMED_ACTOR_CLERK],
          topics: [MALFORMED_TOPIC],
          puzzles: [MALFORMED_PUZZLE],
        },
      },
    ],
  };
}

export function malformedIo(): MemoryContentIo {
  const quests = questsCard(malformedQuest());
  return ioOf([
    { path: ROOMS_PATH, text: serialise(malformedRoomsCard()) },
    { path: NPCS_PATH, text: serialise(malformedNpcsCard()) },
    { path: PUZZLES_PATH, text: serialise(malformedPuzzlesCard()) },
    { path: SPEC_TOPICS_PATH, text: serialise(specTopicsCard()) },
    { path: QUESTS_PATH, text: serialise(quests) },
  ]);
}
