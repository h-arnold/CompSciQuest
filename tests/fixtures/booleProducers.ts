// Deterministic fixtures for the Boole Study interaction producers
// (slice boole-interaction-producers, BSP-01..BSP-31). The zone has no
// authored cards yet, so every ID, room and player-facing string below is a
// declared test literal from the approved design record
// (docs/content/topics/1-6-logical-operations.md §5/§6) or, for pinned engine
// replies, the engine's own copy. No authored YAML, real storage, wall clock,
// Math.random, network or file system is used.
import { resolveGameCommand } from '../../src/application/commandResolution';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import type { Command } from '../../src/core/commands/Command';
import type { Effect } from '../../src/core/effects/Effect';
import { createEffectApplier } from '../../src/core/effects/EffectApplier';
import type { GameEvent } from '../../src/core/events/GameEvent';
import type { GameState } from '../../src/core/GameState';
import type { TurnContext } from '../../src/core/TurnContext';
import { scopedAliases } from './aliases';
import type { VerbTableLike } from './parser';
import {
  catalogueOf,
  FakeRandom,
  makeBundle,
  makeRuntimeState,
  makeStateDto,
} from './persistence';

// ---------------------------------------------------------------------------
// Rooms and flags from the approved design record
// ---------------------------------------------------------------------------

export const ROOM_ENTRANCE_HALL = 'room-entrance-hall';
export const ROOM_SERVANTS_HALL = 'room-servants-hall';
export const ROOM_BACK_STAIRS = 'room-back-stairs';
export const ROOM_PANTRY = 'room-pantry';
export const ROOM_BOOLE_STUDY = 'room-boole-study';
export const ROOM_PROMPT_PRESS = 'room-prompt-press';

export const AND_LEFT = 'and-left-bell-rung';
export const AND_RIGHT = 'and-right-bell-rung';
export const OR_BURNER = 'or-burner-lit';
export const NOT_SIGN = 'not-sign-turned';
export const LEVER_A = 'lever-a-set';
export const LEVER_B = 'lever-b-set';
export const PANTRY_ROW = 'pantry-row-set';
export const COMPOUND_ROWS = 'compound-rows-lit';
export const PORTRAIT_AND = 'portrait-and-hung';
export const PORTRAIT_OR = 'portrait-or-hung';
export const PORTRAIT_XOR = 'portrait-xor-hung';
export const PORTRAIT_NOT = 'portrait-not-hung';
export const XOR_ONE_DISH = 'xor-one-dish';
export const PRESS_WARMED = 'press-warmed';

export const CANDLE_00 = 'candle-00-lit';
export const CANDLE_01 = 'candle-01-lit';
export const CANDLE_10 = 'candle-10-lit';
export const CANDLE_11 = 'candle-11-lit';
export const CANDLE_FLAGS = [
  CANDLE_00,
  CANDLE_01,
  CANDLE_10,
  CANDLE_11,
] as const;

export const PRESS_REQUIREMENTS = [
  'notation-mastered',
  'final-exam-passed',
  'dinner-settled',
  'pantry-open',
  'portraits-matched',
  'table-tested',
  // The score tracker writes quiz completion as an ordinary state flag, so
  // the press can gate on it like any other requirement.
  'quiz-passed:quiz-testimony',
] as const;

// An unrelated flag seeded in several fixtures: it must survive every producer.
export const UNRELATED_FLAG = 'unrelated-household-record';

// ---------------------------------------------------------------------------
// Declared fixture copy (no card exists to own this prose yet)
// ---------------------------------------------------------------------------

export const LEFT_BELL_SUCCESS =
  'The left cord rings and the left rung answers.';
export const RIGHT_BELL_SUCCESS =
  'The right cord rings and the right rung answers.';
export const OR_BURNER_SUCCESS =
  'The burner catches and the kettle begins to mutter.';
export const SIGN_SUCCESS =
  'You turn the sign to face the door and the bolt gives.';
export const SIGN_DESCRIPTION = 'A painted sign hangs above the bolted door.';
export const LEVER_A_SUCCESS = 'Lever A drops into its notch.';
export const LEVER_B_SUCCESS = 'Lever B drops into its notch.';
export const PLATE_SUCCESS =
  'The plate accepts the row and the pantry lock turns.';
export const PLATE_BLOCKED =
  'The plate rejects the row and the levers spring back.';
export const DIAL_SUCCESS =
  'The dial agrees with the candles and the table is tested.';
export const DIAL_BLOCKED =
  'The dial stops at row {row}, where the candles disagree.';
export const DIAL_BLOCKED_PLAIN = 'The dial stops and will not name the row.';
export const PORTRAIT_AND_SUCCESS =
  'The AND portrait hangs square beneath its column.';
export const PORTRAIT_OR_SUCCESS =
  'The OR portrait hangs square beneath its column.';
export const PORTRAIT_XOR_SUCCESS =
  'The XOR portrait hangs square beneath its column.';
export const PORTRAIT_NOT_SUCCESS =
  'The NOT portrait hangs square beneath its column.';
export const SOUP_BLOCKED =
  'XOR has served her one course; the soup stays on the tray.';
export const PUDDING_BLOCKED =
  'XOR has served her one course; the pudding stays on the tray.';
export const SOUP_REFUSAL_TEXT = 'The soup is promised to the first course.';
export const PRESS_SUCCESS =
  'The handle turns and the press warms under your hand.';
export const PRESS_BLOCKED =
  'The press stays cold; a household record is still unsettled.';

// Pinned engine copy, read from the current handlers rather than invented.
// Verbs/index.ts `useHandler()` falls back to FIXED_USE_REFUSAL; the generic
// take refusal is the non-portable fallback; an unmatched put to a portable
// target with no container prose speaks GENERIC_PUT.
export const FIXED_USE_REFUSAL = 'That does not fit the mechanism here.';
export const GENERIC_TAKE_REFUSAL = 'You cannot take that item with you.';
export const GENERIC_PUT = 'You put it down.';
export const TAKEN = 'Taken.';

// ---------------------------------------------------------------------------
// Item catalogue
// ---------------------------------------------------------------------------

export interface FixtureItemSpec {
  readonly id: string;
  readonly name: string;
  readonly aliases: readonly string[];
  readonly roomId: string;
  readonly description: string;
  readonly portable?: boolean;
  readonly useText?: ItemDefinition['useText'];
  readonly interactionText?: ItemDefinition['interactionText'];
  readonly refusalText?: string;
}

function fixtureItem(spec: FixtureItemSpec): ItemDefinition {
  return {
    id: spec.id,
    name: spec.name,
    aliases: scopedAliases(...spec.aliases),
    portable: spec.portable ?? true,
    description: spec.description,
    initialRoom: spec.roomId,
    ...(spec.useText !== undefined && { useText: spec.useText }),
    ...(spec.interactionText !== undefined && {
      interactionText: spec.interactionText,
    }),
    ...(spec.refusalText !== undefined && { refusalText: spec.refusalText }),
  };
}

export const LEFT_BELL_ID = 'item-left-bell-cord';
export const RIGHT_BELL_ID = 'item-right-bell-cord';
export const LEFT_BURNER_ID = 'item-left-burner';
export const RIGHT_BURNER_ID = 'item-right-burner';
export const SIGN_ID = 'item-sign';
export const LEVER_A_ID = 'item-lever-a';
export const LEVER_B_ID = 'item-lever-b';
export const CHECK_PLATE_ID = 'item-check-plate';
export const CHECK_DIAL_ID = 'item-check-dial';
export const AND_PORTRAIT_ID = 'item-portrait-and';
export const AND_FRAME_ID = 'item-frame-and';
export const OR_PORTRAIT_ID = 'item-portrait-or';
export const OR_FRAME_ID = 'item-frame-or';
export const XOR_PORTRAIT_ID = 'item-portrait-xor';
export const XOR_FRAME_ID = 'item-frame-xor';
export const NOT_PORTRAIT_ID = 'item-portrait-not';
export const NOT_FRAME_ID = 'item-frame-not';
export const SOUP_ID = 'item-soup';
export const PUDDING_ID = 'item-pudding';
export const PRESS_HANDLE_ID = 'item-press-handle';
export const PROMPT_PRESS_ID = 'item-prompt-press';
export const PRESS_ANVIL_ID = 'item-press-anvil';

const SPECS = {
  leftBell: {
    id: LEFT_BELL_ID,
    name: 'Left bell cord',
    aliases: ['left bell cord'],
    roomId: ROOM_SERVANTS_HALL,
    description: 'A worn bell cord hangs beside the left rung.',
    useText: { success: LEFT_BELL_SUCCESS },
  },
  rightBell: {
    id: RIGHT_BELL_ID,
    name: 'Right bell cord',
    aliases: ['right bell cord'],
    roomId: ROOM_SERVANTS_HALL,
    description: 'A worn bell cord hangs beside the right rung.',
    useText: { success: RIGHT_BELL_SUCCESS },
  },
  leftBurner: {
    id: LEFT_BURNER_ID,
    name: 'Left burner',
    aliases: ['left burner'],
    roomId: ROOM_SERVANTS_HALL,
    description: 'The left burner sits cold under the kettle.',
    useText: { success: OR_BURNER_SUCCESS },
  },
  rightBurner: {
    id: RIGHT_BURNER_ID,
    name: 'Right burner',
    aliases: ['right burner'],
    roomId: ROOM_SERVANTS_HALL,
    description: 'The right burner sits cold under the kettle.',
    useText: { success: OR_BURNER_SUCCESS },
  },
  sign: {
    id: SIGN_ID,
    name: 'Sign',
    aliases: ['sign'],
    roomId: ROOM_BACK_STAIRS,
    description: SIGN_DESCRIPTION,
    useText: { success: SIGN_SUCCESS },
  },
  signPlain: {
    id: SIGN_ID,
    name: 'Sign',
    aliases: ['sign'],
    roomId: ROOM_BACK_STAIRS,
    description: SIGN_DESCRIPTION,
  },
  leverA: {
    id: LEVER_A_ID,
    name: 'Lever A',
    aliases: ['lever a'],
    roomId: ROOM_PANTRY,
    description: 'A brass lever labelled A.',
    useText: { success: LEVER_A_SUCCESS },
  },
  leverB: {
    id: LEVER_B_ID,
    name: 'Lever B',
    aliases: ['lever b'],
    roomId: ROOM_PANTRY,
    description: 'A brass lever labelled B.',
    useText: { success: LEVER_B_SUCCESS },
  },
  checkPlate: {
    id: CHECK_PLATE_ID,
    name: 'Check plate',
    aliases: ['check plate'],
    roomId: ROOM_PANTRY,
    description: 'A slotted plate waits for the row.',
    useText: { success: PLATE_SUCCESS, blocked: PLATE_BLOCKED },
  },
  checkDial: {
    id: CHECK_DIAL_ID,
    name: 'Check dial',
    aliases: ['check dial'],
    roomId: ROOM_BOOLE_STUDY,
    description: 'A chalked dial waits for the candle row.',
    useText: { success: DIAL_SUCCESS, blocked: DIAL_BLOCKED },
  },
  checkDialPlain: {
    id: CHECK_DIAL_ID,
    name: 'Check dial',
    aliases: ['check dial'],
    roomId: ROOM_BOOLE_STUDY,
    description: 'A chalked dial waits for the candle row.',
    useText: { success: DIAL_SUCCESS, blocked: DIAL_BLOCKED_PLAIN },
  },
  andPortrait: {
    id: AND_PORTRAIT_ID,
    name: 'AND portrait',
    aliases: ['and portrait'],
    roomId: ROOM_SERVANTS_HALL,
    description: 'A framed portrait of AND.',
    useText: { success: PORTRAIT_AND_SUCCESS },
  },
  andFrame: {
    id: AND_FRAME_ID,
    name: 'AND frame',
    aliases: ['and frame'],
    roomId: ROOM_SERVANTS_HALL,
    description: 'An empty frame under the AND column.',
    portable: false,
  },
  orPortrait: {
    id: OR_PORTRAIT_ID,
    name: 'OR portrait',
    aliases: ['or portrait'],
    roomId: ROOM_SERVANTS_HALL,
    description: 'A framed portrait of OR.',
    useText: { success: PORTRAIT_OR_SUCCESS },
  },
  orFrame: {
    id: OR_FRAME_ID,
    name: 'OR frame',
    aliases: ['or frame'],
    roomId: ROOM_SERVANTS_HALL,
    description: 'An empty frame under the OR column.',
    portable: false,
  },
  xorPortrait: {
    id: XOR_PORTRAIT_ID,
    name: 'XOR portrait',
    aliases: ['xor portrait'],
    roomId: ROOM_BACK_STAIRS,
    description: 'A framed portrait of XOR.',
    useText: { success: PORTRAIT_XOR_SUCCESS },
  },
  xorFrame: {
    id: XOR_FRAME_ID,
    name: 'XOR frame',
    aliases: ['xor frame'],
    roomId: ROOM_BACK_STAIRS,
    description: 'An empty frame under the XOR column.',
    portable: false,
  },
  notPortrait: {
    id: NOT_PORTRAIT_ID,
    name: 'NOT portrait',
    aliases: ['not portrait'],
    roomId: ROOM_BACK_STAIRS,
    description: 'A framed portrait of NOT.',
    useText: { success: PORTRAIT_NOT_SUCCESS },
  },
  notFrame: {
    id: NOT_FRAME_ID,
    name: 'NOT frame',
    aliases: ['not frame'],
    roomId: ROOM_BACK_STAIRS,
    description: 'An empty frame under the NOT column.',
    portable: false,
  },
  soup: {
    id: SOUP_ID,
    name: 'Soup',
    aliases: ['soup'],
    roomId: ROOM_BACK_STAIRS,
    description: 'A bowl of soup waits on the tray.',
    useText: {
      success: 'The soup leaves the tray.',
      blocked: SOUP_BLOCKED,
    },
  },
  soupRefusal: {
    id: SOUP_ID,
    name: 'Soup',
    aliases: ['soup'],
    roomId: ROOM_BACK_STAIRS,
    description: 'A bowl of soup waits on the tray.',
    refusalText: SOUP_REFUSAL_TEXT,
  },
  soupPlain: {
    id: SOUP_ID,
    name: 'Soup',
    aliases: ['soup'],
    roomId: ROOM_BACK_STAIRS,
    description: 'A bowl of soup waits on the tray.',
  },
  pudding: {
    id: PUDDING_ID,
    name: 'Pudding',
    aliases: ['pudding'],
    roomId: ROOM_BACK_STAIRS,
    description: 'A dish of pudding waits on the tray.',
    useText: {
      success: 'The pudding leaves the tray.',
      blocked: PUDDING_BLOCKED,
    },
  },
  pressHandle: {
    id: PRESS_HANDLE_ID,
    name: 'Press handle',
    aliases: ['press handle'],
    roomId: ROOM_PROMPT_PRESS,
    description: 'An iron handle beside the press.',
    interactionText: { success: PRESS_SUCCESS, blocked: PRESS_BLOCKED },
  },
  promptPress: {
    id: PROMPT_PRESS_ID,
    name: 'Prompt press',
    aliases: ['prompt press'],
    roomId: ROOM_PROMPT_PRESS,
    description: 'The iron press that prints the prompt.',
    portable: false,
  },
  pressAnvil: {
    id: PRESS_ANVIL_ID,
    name: 'Press anvil',
    aliases: ['press anvil'],
    roomId: ROOM_PROMPT_PRESS,
    description: 'A spare anvil beside the press.',
    portable: false,
  },
} satisfies Record<string, FixtureItemSpec>;

export type BooleItemKey = keyof typeof SPECS;

export function booleItem(key: BooleItemKey): ItemDefinition {
  return fixtureItem(SPECS[key]);
}

export function booleItems(
  ...keys: readonly BooleItemKey[]
): readonly ItemDefinition[] {
  return keys.map((key) => booleItem(key));
}

// ---------------------------------------------------------------------------
// Bundle, state and command harness
// ---------------------------------------------------------------------------

export function booleBundle(items: readonly ItemDefinition[]): ContentBundle {
  return { ...makeBundle(), items: catalogueOf(items) };
}

export interface BooleStateOptions {
  readonly roomId: string;
  readonly inventory?: readonly string[];
  readonly roomInventory?: Readonly<Record<string, readonly string[]>>;
  readonly flags?: Readonly<Record<string, boolean>>;
}

export function booleState(options: BooleStateOptions): GameState {
  const rooms: Record<string, { inventory: string[] }> = {
    [options.roomId]: { inventory: [] },
  };
  const extraRooms = Object.entries(options.roomInventory ?? {});
  for (const [roomId, inventory] of extraRooms) {
    rooms[roomId] = { inventory: [...inventory] };
  }
  return makeRuntimeState(
    makeStateDto({
      player: {
        position: {
          worldId: 'world-stub',
          areaId: 'area-stub',
          roomId: options.roomId,
        },
        inventory: [...(options.inventory ?? [])],
        lives: 3,
      },
      rooms,
      flags: { ...options.flags },
    }),
  );
}

export function ownerOf(state: GameState, itemId: string): string | undefined {
  if (state.player.inventory.includes(itemId)) return 'player';
  const npc = Object.entries(state.npcs).find(([, entry]) =>
    entry.inventory.includes(itemId),
  );
  return npc === undefined
    ? Object.entries(state.rooms).find(([, entry]) =>
        entry.inventory.includes(itemId),
      )?.[0]
    : npc[0];
}

export function booleSnapshot(state: GameState): string {
  return JSON.stringify({
    player: state.player,
    rooms: state.rooms,
    npcs: state.npcs,
    flags: state.flags,
    counters: state.counters,
    status: state.status,
  });
}

export interface FlagEvent {
  readonly flag: string;
  readonly value: boolean;
}

export interface CommandRun {
  readonly command: Command;
  readonly effects: readonly Effect[];
  readonly events: readonly GameEvent[];
  readonly messages: readonly string[];
  readonly flagEvents: readonly FlagEvent[];
  readonly changedFlags: readonly string[];
  readonly beforeSnapshot: string;
  readonly afterSnapshot: string;
}

function changedFlags(
  before: Readonly<Record<string, boolean>>,
  after: Readonly<Record<string, boolean>>,
): readonly string[] {
  const keys = [
    ...new Set([...Object.keys(before), ...Object.keys(after)]),
  ].filter((key) => before[key] !== after[key]);
  keys.sort((left, right) => left.localeCompare(right));
  return keys;
}

export function runResolvedCommand(
  table: VerbTableLike,
  command: Command,
  state: GameState,
  bundle: ContentBundle,
): CommandRun {
  const handler = table.getCommandHandler(command);
  if (handler === undefined) {
    throw new Error(`No verb handler for '${command.kind}'.`);
  }
  const context: TurnContext = {
    turn: state.turn,
    state,
    bundle,
    random: new FakeRandom([0]),
    command,
  };
  const beforeFlags = { ...state.flags };
  const beforeSnapshot = booleSnapshot(state);
  const effects = handler(command, context);
  const applier = createEffectApplier(state, {
    random: new FakeRandom([0]),
    bundle,
  });
  const events = effects.flatMap((effect) => applier.apply(effect));
  return {
    command,
    effects,
    events,
    messages: events.flatMap((event) =>
      event.type === 'message' ? [event.text] : [],
    ),
    flagEvents: events.flatMap((event) =>
      event.type === 'flag-changed'
        ? { flag: event.flag, value: event.value }
        : [],
    ),
    changedFlags: changedFlags(beforeFlags, state.flags),
    beforeSnapshot,
    afterSnapshot: booleSnapshot(state),
  };
}

export function runBooleCommand(
  table: VerbTableLike,
  raw: string,
  state: GameState,
  bundle: ContentBundle,
): CommandRun {
  return runResolvedCommand(
    table,
    resolveGameCommand(raw, state, bundle),
    state,
    bundle,
  );
}

// The press requirements are seeded by the test, never read from the table
// under test, so a success cannot be tautological.
export function pressRequirementFlags(
  missing: readonly string[] = [],
): Record<string, boolean> {
  return Object.fromEntries(
    PRESS_REQUIREMENTS.filter((flag) => !missing.includes(flag)).map((flag) => [
      flag,
      true,
    ]),
  );
}

export function litCandles(lit: readonly string[]): Record<string, boolean> {
  return Object.fromEntries(lit.map((flag) => [flag, true]));
}
