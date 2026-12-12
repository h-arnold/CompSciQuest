// Quest literals and the in-memory card set for the player-facing scene red
// tests. Every assertion runs through MemoryContentIo and runCli; no real card
// set, filesystem, clock, randomness or network is touched. IDs are
// distinctive and never appear in authored prose.
import { MemoryContentIo } from './contentToolchain';
import {
  ACTOR_CLERK,
  ACTOR_COMPOSITOR,
  ACTOR_WARDEN,
  HINTS_PATH,
  HINT_LADDER,
  ITEM_BELL,
  ITEM_BOWL,
  ITEM_DIAL,
  ITEM_LEDGER,
  ITEM_LEVER,
  ITEM_PANEL,
  ITEM_PLATE,
  ITEM_POSTER,
  ITEM_SAMPLE,
  ITEM_STAMP,
  ITEM_TRAY,
  ITEM_WHISK,
  NODE_CHANGE,
  NODE_MENU,
  NPCS_PATH,
  PF_AREA_ID,
  PUZZLES_PATH,
  PUZZLE_ANNEX,
  PUZZLE_CONFIRM,
  PUZZLE_FIRST,
  PUZZLE_MUTE,
  PUZZLE_PROOF,
  PUZZLE_QUIET,
  PUZZLE_STAGE,
  QUESTS_PATH,
  ROOMS_PATH,
  ROOM_ANNEX,
  ROOM_ARCHIVE,
  ROOM_CLOISTER,
  ROOM_COURT,
  ROOM_GALLERY,
  ROOM_HINT,
  ROOM_LAMP,
  ROOM_LOOM,
  ROOM_MENU,
  ROOM_NOTICE,
  ROOM_OFFICE,
  ROOM_PRINT,
  ROOM_QUIET,
  ROOM_REPLIES,
  ROOM_SPEECH,
  ROOM_STAGE,
  ROOM_VAULT,
  ROOM_VOID,
  SCENERY_FRAME,
  SPEC_TOPICS_PATH,
  SPEC_TOPIC,
  STATE_ALERT,
  STATE_CALM,
  STATE_QUIET,
  TOPIC_ACTIVE,
  TOPIC_BOUND,
  TOPIC_DUPE,
  TOPIC_EMPTY,
  TOPIC_LOOSE,
  TOPIC_REPEATED,
  TOPIC_ROTATING,
  TOPIC_SILENT,
  TOPIC_SILENT_STATE,
  TOPIC_STAGE,
  TOPIC_STANDING,
  TOPIC_UNBOUND,
  type Data,
  type RenderRun,
  roomsCard,
} from './questRenderPlayerFacingSceneCards';
import {
  hintsCard,
  npcsCard,
  puzzlesCard,
  specTopicsCard,
} from './questRenderPlayerFacingSceneTables';

function serialise(value: Data): string {
  return JSON.stringify(value);
}

function step(
  id: string,
  roomId: string,
  references: Data = {},
  narrativePoint = 'startingPoint',
): Data {
  return {
    id,
    outline: 'Read the scene.',
    narrativePoint,
    room: roomId,
    refs: references,
  };
}

export function quest(
  id: string,
  title: string,
  roomId: string,
  steps: readonly Data[],
  completesWith: string,
): Data {
  return {
    id,
    title,
    premise: 'A scene waits to be read.',
    goal: 'The scene reads cleanly.',
    outline: 'Read the scene in order.',
    startingPoint: 'The player arrives.',
    midpoint: 'The scene turns.',
    payoff: 'The scene settles.',
    room: roomId,
    specTopics: [SPEC_TOPIC],
    teaching: 'data-types, AO1 taught.',
    completesWith,
    steps,
  };
}

export function arrivalsQuest(): Data {
  return quest(
    'quest-pf-scene-arrivals',
    'The Four Arrivals',
    ROOM_VAULT,
    [
      step('step-pf-scene-vault', ROOM_VAULT),
      step('step-pf-scene-gallery', ROOM_GALLERY, {}, 'midpoint'),
      step('step-pf-scene-court', ROOM_COURT, {}, 'payoff'),
      step(
        'step-pf-scene-void',
        ROOM_VOID,
        { puzzles: [PUZZLE_PROOF] },
        'payoff',
      ),
    ],
    PUZZLE_PROOF,
  );
}

export function noticeQuest(): Data {
  return quest(
    'quest-pf-scene-notice',
    'The Printed Slip',
    ROOM_NOTICE,
    [step('step-pf-scene-notice', ROOM_NOTICE, { puzzles: [PUZZLE_PROOF] })],
    PUZZLE_PROOF,
  );
}

export function printQuest(): Data {
  return quest(
    'quest-pf-scene-print',
    'The Specimen Plate',
    ROOM_PRINT,
    [
      step('step-pf-scene-print', ROOM_PRINT, {
        items: [ITEM_PLATE],
        puzzles: [PUZZLE_PROOF],
      }),
    ],
    PUZZLE_PROOF,
  );
}

export function loomQuest(): Data {
  return quest(
    'quest-pf-scene-loom',
    'The Loom Frame',
    ROOM_LOOM,
    [
      step('step-pf-scene-loom', ROOM_LOOM, {
        items: [ITEM_BELL],
        scenery: [SCENERY_FRAME],
        actors: [ACTOR_WARDEN],
        actorStates: [STATE_CALM, STATE_ALERT],
        puzzles: [PUZZLE_PROOF],
      }),
    ],
    PUZZLE_PROOF,
  );
}

export function menuQuest(): Data {
  return quest(
    'quest-pf-scene-menu',
    'The Menu Order',
    ROOM_MENU,
    [
      step('step-pf-scene-menu', ROOM_MENU, {
        actors: [ACTOR_COMPOSITOR],
        nodes: [NODE_MENU],
        topics: [
          TOPIC_STANDING,
          TOPIC_DUPE,
          TOPIC_EMPTY,
          TOPIC_ACTIVE,
          TOPIC_UNBOUND,
        ],
        puzzles: [PUZZLE_PROOF],
      }),
    ],
    PUZZLE_PROOF,
  );
}

export function speechQuest(): Data {
  return quest(
    'quest-pf-scene-speech',
    'The Spoken Forms',
    ROOM_SPEECH,
    [
      step('step-pf-scene-speech', ROOM_SPEECH, {
        actors: [ACTOR_COMPOSITOR],
        topics: [TOPIC_BOUND, TOPIC_ROTATING, TOPIC_LOOSE],
        puzzles: [PUZZLE_PROOF],
      }),
    ],
    PUZZLE_PROOF,
  );
}

export function repliesQuest(): Data {
  return quest(
    'quest-pf-scene-replies',
    'The Repeated Replies',
    ROOM_REPLIES,
    [
      step('step-pf-scene-replies', ROOM_REPLIES, {
        topics: [TOPIC_REPEATED, TOPIC_SILENT],
        puzzles: [PUZZLE_PROOF],
      }),
    ],
    PUZZLE_PROOF,
  );
}

export function nodeChangeQuest(): Data {
  return quest(
    'quest-pf-scene-node-change',
    'The Node Change',
    ROOM_LAMP,
    [
      step('step-pf-scene-node-change', ROOM_LAMP, {
        nodes: [NODE_CHANGE],
        puzzles: [PUZZLE_PROOF],
      }),
    ],
    PUZZLE_PROOF,
  );
}

export function silentStateQuest(): Data {
  return quest(
    'quest-pf-scene-silent-state',
    'The Silent State',
    ROOM_QUIET,
    [
      step('step-pf-scene-silent-state', ROOM_QUIET, {
        actors: [ACTOR_CLERK],
        actorStates: [STATE_QUIET],
        topics: [TOPIC_SILENT_STATE],
        puzzles: [PUZZLE_QUIET],
      }),
    ],
    PUZZLE_QUIET,
  );
}

export function stageQuest(): Data {
  return quest(
    'quest-pf-scene-stage',
    'The Proof Stage',
    ROOM_STAGE,
    [
      step('step-pf-scene-stage', ROOM_STAGE, {
        items: [ITEM_DIAL, ITEM_POSTER, ITEM_TRAY, ITEM_SAMPLE],
        topics: [TOPIC_STAGE],
        puzzles: [PUZZLE_STAGE],
      }),
    ],
    PUZZLE_STAGE,
  );
}

export function officeQuest(): Data {
  return quest(
    'quest-pf-scene-office',
    'The Clerk at Work',
    ROOM_OFFICE,
    [
      step('step-pf-scene-office', ROOM_OFFICE, {
        items: [ITEM_LEVER, ITEM_PANEL],
        actors: [ACTOR_CLERK],
        puzzles: [PUZZLE_CONFIRM],
      }),
    ],
    PUZZLE_CONFIRM,
  );
}

export function annexQuest(): Data {
  return quest(
    'quest-pf-scene-annex',
    'The Annex Change',
    ROOM_ANNEX,
    [
      step('step-pf-scene-annex', ROOM_ANNEX, {
        items: [ITEM_WHISK, ITEM_BOWL],
        rooms: [ROOM_CLOISTER],
        puzzles: [PUZZLE_ANNEX],
        hints: [HINT_LADDER],
      }),
    ],
    PUZZLE_ANNEX,
  );
}

export function archiveQuest(): Data {
  return quest(
    'quest-pf-scene-archive',
    'The Archive Proofs',
    ROOM_ARCHIVE,
    [
      step('step-pf-scene-archive', ROOM_ARCHIVE, {
        items: [ITEM_STAMP, ITEM_LEDGER],
        puzzles: [PUZZLE_FIRST, PUZZLE_MUTE],
      }),
    ],
    PUZZLE_FIRST,
  );
}

export function hintQuest(): Data {
  return quest(
    'quest-pf-scene-hint',
    'The Single Hint',
    ROOM_HINT,
    [
      step('step-pf-scene-hint', ROOM_HINT, {
        puzzles: [PUZZLE_PROOF],
        hints: [HINT_LADDER],
      }),
    ],
    PUZZLE_PROOF,
  );
}

function baseCardFiles(): { path: string; text: string }[] {
  return [
    { path: ROOMS_PATH, text: serialise(roomsCard()) },
    { path: NPCS_PATH, text: serialise(npcsCard()) },
    { path: PUZZLES_PATH, text: serialise(puzzlesCard()) },
    { path: HINTS_PATH, text: serialise(hintsCard()) },
    { path: SPEC_TOPICS_PATH, text: serialise(specTopicsCard()) },
  ];
}

export function renderIo(quests: readonly Data[]): MemoryContentIo {
  return new MemoryContentIo([
    ...baseCardFiles(),
    {
      path: QUESTS_PATH,
      text: serialise({
        kind: 'quest',
        areaId: PF_AREA_ID,
        status: 'draft',
        quests,
      }),
    },
  ]);
}

export function stdoutOf(run: RenderRun): string {
  return run.stdout.join('\n');
}
