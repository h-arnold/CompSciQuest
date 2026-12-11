// Shared identifiers for the R2a renderer fixtures. The R1 fixture owns the
// base area; this module re-exports its IDs and names the R2a additions.
export {
  ACTOR,
  AREA_ID,
  ITEM_CACHE,
  ITEM_PLATE,
  PUZZLE,
  QUIZ,
  ROOM_BAY,
  ROOM_HALL,
  SPEC_TOPIC,
  STATE_READY,
  TOPIC_TOKEN,
  TOPIC_TYPES,
} from './questRender';

export const ROOM_GALLERY = 'room-variant-gallery';
export const SCENERY_CARD = 'scenery-gallery-card';
export const ITEM_PLAIN = 'item-plain-note';
export const ITEM_VARIANT = 'item-variant-plate';
export const ITEM_CONTAINER = 'item-container-bin';
export const ITEM_LOCKED = 'item-locked-cabinet';
export const ITEM_KEY = 'item-brass-key';
export const ITEM_CLUE = 'item-clue-ledger';
export const ITEM_SELECT = 'item-select-plate';
export const ITEM_ENTRY = 'item-entry-plate';
export const ITEM_NODE = 'item-node-plate';
export const ITEM_KNOWLEDGE = 'item-knowledge-plate';
export const TOPIC_LEARN = 'topic-learns-types';
export const TOPIC_PLAIN = 'topic-plain-sort';
export const NODE_ENTRY = 'node-entry-hall';
export const NODE_SELF = 'node-self-hall';
export const PUZZLE_PRODUCER = 'puzzle-producer';
export const PUZZLE_CONSUMER = 'puzzle-consumer';
export const PUZZLE_SIBLING = 'puzzle-sibling';
export const PUZZLE_SAME = 'puzzle-same';
export const PUZZLE_CLEARER = 'puzzle-clearer';
// quest-render-format slice additions (P0/P3/P4 fixtures).
export const ITEM_ALL = 'item-all-plate';
export const ITEM_MULTI = 'item-multi-plate';
export const ITEM_DEFAULTLESS = 'item-defaultless-plate';
export const ITEM_NEGATED = 'item-negated-plate';
export const ITEM_LONG = 'item-long-prose';
export const PUZZLE_MULTI = 'puzzle-multi-producer';
export const PUZZLE_NEGATED = 'puzzle-negated-producer';
export const STATE_LONG = 'actorstate-long';
export const HINT_LONG = 'hint-long-prose';
export const QUESTION_LONG = 'q-long-explanation';
