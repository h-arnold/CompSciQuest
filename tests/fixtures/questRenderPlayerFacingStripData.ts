// Shared identifiers, authored prose and card-set assembly helpers for the
// player-facing strip fixture. The fixture is split by responsibility to stay
// under the 600-line cap; `questRenderPlayerFacingStrip.ts` is the entry point.
// Every assertion runs through runCli with MemoryContentIo: no real card set,
// filesystem, clock, randomness or network.
import { MemoryContentIo } from './contentToolchain';
import type { Data } from './questRender';

export const STRIP_AREA_ID = '9-9-9-stripworks';

export const ROOMS_PATH = `${STRIP_AREA_ID}/rooms.yaml`;
export const NPCS_PATH = `${STRIP_AREA_ID}/npcs.yaml`;
export const QUIZZES_PATH = `${STRIP_AREA_ID}/quizzes.yaml`;
export const PUZZLES_PATH = `${STRIP_AREA_ID}/puzzles.yaml`;
export const HAZARDS_PATH = `${STRIP_AREA_ID}/hazards.yaml`;
export const HINTS_PATH = `${STRIP_AREA_ID}/hints.yaml`;
export const QUESTS_PATH = `${STRIP_AREA_ID}/quests.yaml`;
export const SPEC_TOPICS_PATH = 'spec-topics.yaml';

export const AREA_DEFINITION_ID = 'area-test-stripworks';
export const WORLD_ID = 'world-test-stripworks';
export const SPEC_TOPIC = 'guard-duty';
export const STRIP_SPEC_TOPIC = 'strip-notice-topic';

// Guard fixture identifiers and player prose. None of the prose contains the
// five guard tokens or a card ID; the IDs are distinct hyphenated tokens so a
// whole-output scan cannot mistake ordinary prose for a leak.
export const ROOM_GUARD = 'room-guard-hall';
export const ROOM_ANNEX = 'room-guard-annex';
export const ITEM_TOKEN = 'item-guard-token';
export const ITEM_TALLY_SLIP = 'item-guard-tally-slip';
export const SCENERY_NOTICE = 'scenery-guard-notice';
export const ACTOR_KEEPER = 'npc-guard-keeper';
export const STATE_READY = 'actorstate-guard-ready';
export const TOPIC_BRIEFING = 'topic-guard-briefing';
export const NODE_BRIEFING = 'node-guard-briefing';
export const PUZZLE_TALLY = 'puzzle-guard-tally';
export const QUIZ_CHECK = 'quiz-guard-check';
export const QUESTION_ONE = 'question-guard-one';
export const QUESTION_TWO = 'question-guard-two';
export const HAZARD_DRAFT = 'hazard-guard-draft';
export const HINT_NUDGE = 'hint-guard-nudge';
export const FLAG_ROSTER_READ = 'guard-roster-read';
export const QUEST_GUARD = 'quest-guard-duty';

export const GUARD_ROOM_TEXT =
  'Morning light falls across the guard room floor.';
export const GUARD_ITEM_NAME = 'brass token';
export const GUARD_ITEM_TEXT = 'A small disc stamped with a watchful eye.';
export const GUARD_ITEM_VARIANT_TEXT = 'The small disc gleams in the light.';
export const GUARD_TALLY_SLIP_TEXT = 'A tally slip rests beside the desk.';
export const GUARD_SCENERY_NAME = 'guard notice';
export const GUARD_SCENERY_TEXT =
  'A printed notice reads: Report at the desk before the bell.';
export const GUARD_SCENERY_VARIANT_TEXT = 'The guard notice is freshly inked.';
export const GUARD_STATE_TEXT = 'A lamp burns beside the keeper.';
export const GUARD_ACTOR_NAME = 'the guard keeper';
export const GUARD_PROMPT = '(You could ask about the roster.)';
export const GUARD_REPLY = 'The roster names every post.';
export const GUARD_TOPIC_MESSAGE = 'The keeper taps the roster.';
export const GUARD_PUZZLE_MESSAGE = 'The tally is marked.';
export const GUARD_HINT_TEXT = 'Check the roster on the wall.';
export const GUARD_HINT_LATER_TEXT = 'Ask the keeper about the bell.';
export const GUARD_TRACE_TEXT = 'The door rattles.';
export const GUARD_HAZARD_REASON = 'A cold draught crosses the floor.';
export const GUARD_EXIT_BLOCKED = 'The east door is barred.';
export const GUARD_EXIT_STATE = 'Barred until the roster is read';
export const GUARD_QUIZ_PASS_TEXT = 'The check is passed.';
export const GUARD_QUIZ_FAIL_TEXT = 'The check is failed.';

export const GUARD_CARD_IDS: readonly string[] = [
  STRIP_AREA_ID,
  AREA_DEFINITION_ID,
  WORLD_ID,
  ROOM_GUARD,
  ROOM_ANNEX,
  ITEM_TOKEN,
  ITEM_TALLY_SLIP,
  SCENERY_NOTICE,
  ACTOR_KEEPER,
  STATE_READY,
  TOPIC_BRIEFING,
  NODE_BRIEFING,
  PUZZLE_TALLY,
  QUIZ_CHECK,
  QUESTION_ONE,
  QUESTION_TWO,
  HAZARD_DRAFT,
  HINT_NUDGE,
  FLAG_ROSTER_READ,
  SPEC_TOPIC,
  STRIP_SPEC_TOPIC,
  QUEST_GUARD,
  'step-guard-arrival',
  'step-guard-review',
];

// Malformed fixture identifiers and prose.
export const MALFORMED_ROOM_NAMELESS = 'room-malformed-hall';
export const MALFORMED_ROOM_NOTICE = 'room-malformed-notice';
export const MALFORMED_ITEM_NAMELESS = 'item-malformed-nameless';
export const MALFORMED_ITEM_NAMED = 'item-malformed-form';
export const MALFORMED_SCENERY_NAMELESS = 'scenery-malformed-nameless';
export const MALFORMED_ACTOR_NAMELESS = 'npc-malformed-nameless';
export const MALFORMED_ACTOR_CLERK = 'npc-malformed-clerk';
export const MALFORMED_STATE_VISIBLE = 'actorstate-malformed-seen';
export const MALFORMED_STATE_BLANK = 'actorstate-malformed-blank';
export const MALFORMED_TOPIC = 'topic-malformed-silent';
export const MALFORMED_PUZZLE = 'puzzle-malformed-check';
export const MALFORMED_MISSING_ITEM = 'item-malformed-missing';
export const QUEST_MALFORMED = 'quest-malformed-tour';

export const MALFORMED_ROOM_TEXT = 'The hall waits with a broken sign.';
export const MALFORMED_ITEM_TEXT = 'A nameless label lies on the desk.';
export const MALFORMED_SCENERY_TEXT = 'A blank placard leans against the wall.';
export const MALFORMED_STATE_TEXT = 'A watcher waits without a name.';
export const MALFORMED_NAMED_ROOM = 'The Notice Room';
export const MALFORMED_NOTICE_BEFORE = 'The notice begins:';
export const MALFORMED_NOTICE_AFTER = 'and the ink holds.';
export const MALFORMED_FORM_TEXT = 'A printed form waits under the bell.';
export const MALFORMED_TOPIC_REPLY = 'A reply without a prompt must not print.';
export const MALFORMED_CLERK_NAME = 'the clerk';

export const MALFORMED_CARD_IDS: readonly string[] = [
  MALFORMED_ROOM_NAMELESS,
  MALFORMED_ROOM_NOTICE,
  MALFORMED_ITEM_NAMELESS,
  MALFORMED_ITEM_NAMED,
  MALFORMED_SCENERY_NAMELESS,
  MALFORMED_ACTOR_NAMELESS,
  MALFORMED_ACTOR_CLERK,
  MALFORMED_STATE_VISIBLE,
  MALFORMED_STATE_BLANK,
  MALFORMED_TOPIC,
  MALFORMED_PUZZLE,
  MALFORMED_MISSING_ITEM,
  QUEST_MALFORMED,
];

// Structural-strip fixture: in-game prose that contains two guard tokens.
export const STRIP_ROOM = 'room-strip-notice';
export const STRIP_ITEM = 'item-strip-form';
export const STRIP_PUZZLE = 'puzzle-strip-check';
export const STRIP_QUEST = 'quest-strip-notice';
export const STRIP_NOTICE_TEXT =
  'A printed sign reads: authoring: only the clerk may file. when: the bell rings.';
export const STRIP_FORM_TEXT = 'A printed form waits under the bell.';
export const STRIP_CLUE = 'Arriving state: The Notice Room. Room text: plain.';

export function serialise(value: Data): string {
  return JSON.stringify(value);
}

export function ioOf(
  files: readonly { path: string; text: string }[],
): MemoryContentIo {
  return new MemoryContentIo(files);
}

export function areaDefinition(roomId: string): Data {
  return {
    id: AREA_DEFINITION_ID,
    worldId: WORLD_ID,
    name: 'The Stripworks',
    startRoomId: roomId,
    lives: 3,
  };
}

export function worldsCard(): Data[] {
  return [
    {
      id: WORLD_ID,
      name: 'The Stripworks',
      areaIds: [AREA_DEFINITION_ID],
      startAreaId: AREA_DEFINITION_ID,
      lives: 3,
    },
  ];
}

export function specTopicsCard(): Data {
  return {
    kind: 'spec-topics',
    status: 'draft',
    topics: [
      {
        id: SPEC_TOPIC,
        title: 'Guard duty',
        specReference: '§9.9.9',
        status: 'covered',
        evidence: 'The fixture declares one synthetic topic.',
      },
      {
        id: STRIP_SPEC_TOPIC,
        title: 'Notice reading',
        specReference: '§9.9.8',
        status: 'covered',
        evidence: 'The fixture declares one synthetic notice topic.',
      },
    ],
  };
}

export function questsCard(quest: Data): Data {
  return {
    kind: 'quest',
    areaId: STRIP_AREA_ID,
    status: 'draft',
    quests: [quest],
  };
}
