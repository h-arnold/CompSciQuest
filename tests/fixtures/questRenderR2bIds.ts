// Shared identifiers for the R2b renderer fixtures. The R1 and R2a fixtures
// own the base area; this module names the R2b additions and re-exports the
// IDs the quest builders and tests share.
export {
  ACTOR,
  AREA_ID,
  HAZARD,
  HINT,
  ITEM_CACHE,
  NODE_TYPES,
  PUZZLE,
  QUIZ,
  QUESTION_ONE,
  QUESTION_TWO,
  ROOM_BAY,
  ROOM_HALL,
  SCENERY_HANGERS,
  SPEC_TOPIC,
  STATE_READY,
  STATE_RECRUITED,
  TOPIC_TOKEN,
  TOPIC_TYPES,
} from './questRender';

export const ACTOR_ALIASED = 'npc-envoy';
export const ACTOR_NAMELESS = 'npc-nameless';
export const TOPIC_ORDER_A = 'topic-order-a';
export const TOPIC_ORDER_B = 'topic-order-b';
export const PUZZLE_REQUIRED = 'puzzle-required';
export const PUZZLE_MESSAGE = 'puzzle-message';
export const HAZARD_QUEST = 'hazard-quest-level';
export const HAZARD_GROUP = 'hazard-group-level';
export const SPEC_TOPIC_TWO = 'number-conversion';
export const TOPIC_BARE = 'topic-bare-response';
export const PUZZLE_ORDER_ACTIVE = 'puzzle-order-active';
export const NODE_ORDER = 'node-embedded-order-topic';
