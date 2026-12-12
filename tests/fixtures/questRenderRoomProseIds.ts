import { ACTOR, ITEM_CACHE } from './questRender';
import type { Data } from './questRender';

// Shared identifiers for the room-prose renderer fixtures. The R1 and R2
// fixtures own the base area; this module names the room-prose additions and
// the authored texts the assertions read back.
export const ROOM_LAMP_HALL = 'room-lamp-hall';
export const ROOM_COUNTER_NICHE = 'room-counter-niche';
export const ROOM_RECORDS = 'room-records-office';
export const ROOM_PLAIN_ANNEX = 'room-plain-annex';
export const ROOM_SUPPLY = 'room-supply-office';
export const ROOM_OVERFLOW = 'room-supply-overflow';
export const ROOM_BENCH = 'room-tool-bench';
export const ROOM_LAB_A = 'room-lab-a';
export const ROOM_LAB_B = 'room-lab-b';
export const ROOM_ENTRY_ANNEX = 'room-entry-annex';
export const ROOM_REPEAT = 'room-repeat-hall';
export const ROOM_REPEAT_ROW = 'room-repeat-workroom';
export const ROOM_ROWS_ONLY = 'room-rows-only-niche';
export const ROOM_MALFORMED = 'room-malformed-niche';

export const ITEM_BRUSH = 'item-brush';
export const ITEM_TRAY = 'item-tray';
export const ITEM_CUPBOARD = 'item-tool-cupboard';
export const ITEM_CLOTH = 'item-cloth';
export const ITEM_LEVER = 'item-lever';

export const PUZZLE_LAMPS = 'puzzle-lamp-producer';
export const PUZZLE_PRIYA = 'puzzle-priya-choice';
export const PUZZLE_DIAL = 'puzzle-dial-producer';
export const PUZZLE_CUPBOARD = 'puzzle-cupboard-open';
export const PUZZLE_UNRELATED = 'puzzle-unrelated-flag';
export const PUZZLE_REPEAT = 'puzzle-repeat-producer';

export const TOPIC_CUPBOARD = 'topic-open-cupboard';

// Long enough to wrap at the 100-column width the renderer uses.
export const LAMP_VARIANT_TEXT =
  'The first lamp lights the hall and the shelves throw long shadows ' +
  'across the flagged floor while the brass rails catch the glow.';

export const SUPPLY_OPEN_TEXT =
  'The supply office shelves stand open and the ledgers show their stamped ' +
  'dates along the spines while the cupboard door swings wide.';

// The change-block prose is authored with an item marker, so the RS-07 block
// pins marker substitution before wrapping. The expected text is the authored
// display form: `<name> (<id>)`.
export const OVERFLOW_OPEN_TEXT =
  `The overflow store stands open and register cache (${ITEM_CACHE}) ` +
  'waits inside.';

export const PLAIN_ANNEX_TEXT =
  `The annex table holds \${item:${ITEM_CACHE}} beside a note that runs ` +
  'well past the hundred column measure so the wrap must break it before ' +
  `the second line ends.\n\nA second paragraph names \${npc:${ACTOR}} and stops.`;

export function annexEntryEffects(): Data[] {
  return [{ kind: 'set-flag', flag: 'annex-open', value: true }];
}
