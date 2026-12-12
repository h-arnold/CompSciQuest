// Structural-strip fixture cards for PF-25: the in-game room prose contains
// `authoring` and `when:` and must stay, because stripping is structural and
// never keyword-based. The guard test does not run over this fixture.
import { MemoryContentIo } from './contentToolchain';
import type { Data } from './questRender';
import {
  PUZZLES_PATH,
  QUESTS_PATH,
  ROOMS_PATH,
  SPEC_TOPICS_PATH,
  STRIP_AREA_ID,
  STRIP_FORM_TEXT,
  STRIP_ITEM,
  STRIP_NOTICE_TEXT,
  STRIP_PUZZLE,
  STRIP_QUEST,
  STRIP_ROOM,
  STRIP_SPEC_TOPIC,
  areaDefinition,
  ioOf,
  questsCard,
  serialise,
  specTopicsCard,
  worldsCard,
} from './questRenderPlayerFacingStripData';

function stripRoomsCard(): Data {
  return {
    kind: 'area',
    areaId: STRIP_AREA_ID,
    status: 'draft',
    topicIds: [STRIP_SPEC_TOPIC],
    definition: areaDefinition(STRIP_ROOM),
    worlds: worldsCard(),
    rooms: [
      {
        id: STRIP_ROOM,
        title: 'The Notice Room',
        description: STRIP_NOTICE_TEXT,
        exits: [],
        score: 0,
      },
    ],
    items: [
      {
        id: STRIP_ITEM,
        name: 'printed form',
        description: STRIP_FORM_TEXT,
        initialRoom: STRIP_ROOM,
      },
    ],
  };
}

function stripPuzzlesCard(): Data {
  return {
    kind: 'puzzle',
    areaId: STRIP_AREA_ID,
    status: 'draft',
    topicIds: [STRIP_SPEC_TOPIC],
    puzzles: [
      {
        id: STRIP_PUZZLE,
        topicId: STRIP_SPEC_TOPIC,
        score: 0,
        requirements: [],
        onSolve: [],
        dependsOn: [],
      },
    ],
  };
}

function stripQuest(): Data {
  return {
    id: STRIP_QUEST,
    title: 'The Notice Reading',
    premise: 'A sign carries two metadata-looking words.',
    goal: 'The sign is read.',
    outline: 'Read the sign and take the form.',
    startingPoint: 'The player arrives at the notice.',
    midpoint: 'The player takes the form.',
    payoff: 'The notice is filed.',
    room: STRIP_ROOM,
    specTopics: [STRIP_SPEC_TOPIC],
    teaching: 'structural stripping, synthetic fixture text',
    completesWith: STRIP_PUZZLE,
    steps: [
      {
        id: 'step-strip-notice',
        narrativePoint: 'startingPoint',
        outline: 'Read the printed sign.',
        refs: {
          items: [STRIP_ITEM],
          puzzles: [STRIP_PUZZLE],
        },
      },
    ],
  };
}

export function stripIo(): MemoryContentIo {
  const quests = questsCard(stripQuest());
  return ioOf([
    { path: ROOMS_PATH, text: serialise(stripRoomsCard()) },
    { path: PUZZLES_PATH, text: serialise(stripPuzzlesCard()) },
    { path: SPEC_TOPICS_PATH, text: serialise(specTopicsCard()) },
    { path: QUESTS_PATH, text: serialise(quests) },
  ]);
}
