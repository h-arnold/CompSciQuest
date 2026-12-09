// Deterministic in-memory fixtures for the targeted-put runtime slice
// (TP-RES-*, TP-PRO-* and TP-REP-*). Cards, state, puzzles and commands are
// built in memory; no authored YAML, real storage, clock, Math.random, network
// or file system is used. The rubbish-chute fixtures supply the rooms, area and
// runtime state helpers so this slice shares one deterministic world.
import type { ContentBundle } from '../../src/content/ContentBundle';
import type {
  ItemDefinition,
  TargetedPut,
} from '../../src/content/ItemDefinition';
import type { Effect } from '../../src/core/effects/Effect';
import type { GameState, GameStateDto } from '../../src/core/GameState';
import type { Puzzle } from '../../src/core/puzzles/Puzzle';
import { scopedAliases } from './aliases';
import { SERVANTS_HALL_ID, chuteBundle, chuteState } from './rubbishChute';

export const TARGET_ID = 'item-offering-bin';
export const OTHER_TARGET_ID = 'item-spare-bin';
export const PUT_ITEM_ID = 'item-put-object';
export const OTHER_ITEM_ID = 'item-spare-object';
export const THIRD_ITEM_ID = 'item-third-object';
export const PROTECTED_ITEM_ID = 'item-protected-object';
export const PROTECTED_FLAG = 'put-object-needed';
export const WILDCARD_FLAG = 'wildcard-put-flag';
export const SPECIFIC_FLAG = 'specific-put-flag';
export const CARD_FLAG = 'card-put-flag';
export const TABLE_FLAG = 'table-put-flag';
export const GATE_FLAG = 'gate-put-flag';
export const GATE_ITEM_ID = 'item-gate-object';

export const TARGET_CARD_LINE = 'The offering bin hums.';
export const TARGET_USE_LINE = 'The offering bin can take things.';
export const TARGET_DESCRIPTION = 'A bin for offerings.';
export const PUT_CARD_LINE = 'The put object glows.';
export const PUT_USE_LINE = 'The put object is useful.';
export const PUT_DESCRIPTION = 'An object made for putting.';
export const SPECIFIC_TEXT = 'The bin accepts this offering specially.';
export const WILDCARD_TEXT = 'The bin accepts anything.';
export const CARD_TEXT = 'The card row answers.';
export const REWARD_TEXT = 'The bin rewards the offering.';
export const THIRD_TEXT = 'The third object goes in.';

export function flagEffect(flag: string, isSet = true): Effect {
  return { kind: 'set-flag', flag, value: isSet };
}

export function messageEffect(text: string): Effect {
  return { kind: 'message', text };
}

export function removeEffect(itemId: string): Effect {
  return { kind: 'remove-item', itemId };
}

export function transferEffect(
  itemId: string,
  fromOwnerId: string,
  toOwnerId: string,
): Effect {
  return { kind: 'transfer-item', itemId, fromOwnerId, toOwnerId };
}

// One authored row on the target card; every row is room-scoped by default.
export function putRow(overrides: Partial<TargetedPut> = {}): TargetedPut {
  return { roomId: SERVANTS_HALL_ID, ...overrides };
}

export function targetItem(
  rows: readonly TargetedPut[],
  overrides: Partial<ItemDefinition> = {},
): ItemDefinition {
  return {
    id: TARGET_ID,
    name: 'offering bin',
    aliases: scopedAliases('bin', 'offering bin'),
    portable: false,
    description: TARGET_DESCRIPTION,
    initialRoom: SERVANTS_HALL_ID,
    targetedPuts: rows,
    ...overrides,
  };
}

export function putItem(
  overrides: Partial<ItemDefinition> = {},
): ItemDefinition {
  return {
    id: PUT_ITEM_ID,
    name: 'put object',
    aliases: scopedAliases('object', 'put object'),
    portable: true,
    description: PUT_DESCRIPTION,
    initialRoom: SERVANTS_HALL_ID,
    ...overrides,
  };
}

export function otherItem(
  overrides: Partial<ItemDefinition> = {},
): ItemDefinition {
  return {
    id: OTHER_ITEM_ID,
    name: 'spare object',
    aliases: scopedAliases('spare', 'spare object'),
    portable: true,
    description: 'A spare object.',
    initialRoom: SERVANTS_HALL_ID,
    ...overrides,
  };
}

export function thirdItem(
  overrides: Partial<ItemDefinition> = {},
): ItemDefinition {
  return {
    id: THIRD_ITEM_ID,
    name: 'third object',
    aliases: scopedAliases('third', 'third object'),
    portable: true,
    description: 'A third object.',
    initialRoom: SERVANTS_HALL_ID,
    ...overrides,
  };
}

// An item a puzzle can still want through the flag its targeted use writes.
export function protectedItem(
  overrides: Partial<ItemDefinition> = {},
): ItemDefinition {
  return putItem({
    id: PROTECTED_ITEM_ID,
    name: 'protected object',
    aliases: scopedAliases('protected', 'protected object'),
    targetedUses: [
      {
        targetId: TARGET_ID,
        roomId: SERVANTS_HALL_ID,
        effects: [flagEffect(PROTECTED_FLAG)],
      },
    ],
    ...overrides,
  });
}

export function flagPuzzle(id: string, flag: string): Puzzle {
  return {
    id,
    requirements: [{ kind: 'flag-set', flag }],
    onSolve: [],
    score: 0,
    dependsOn: [],
  };
}

export function itemPuzzle(id: string, itemId: string): Puzzle {
  return {
    id,
    requirements: [{ kind: 'has-item', itemId }],
    onSolve: [],
    score: 0,
    dependsOn: [],
  };
}

export interface PutSceneOptions {
  readonly target?: ItemDefinition;
  readonly items?: readonly ItemDefinition[];
  readonly inventory?: readonly string[];
  readonly roomId?: string;
  readonly roomInventory?: Readonly<Record<string, readonly string[]>>;
  readonly flags?: Readonly<Record<string, boolean>>;
  readonly puzzleDefinitions?: readonly Puzzle[];
  readonly puzzleStates?: GameStateDto['puzzles'];
  readonly progress?: GameStateDto['progress'];
}

export interface PutScene {
  readonly bundle: ContentBundle;
  readonly state: GameState;
}

// The target stands in the player's room and the put item is carried unless a
// test overrides either. The chute rooms supply every room the slice needs.
export function putScene(options: PutSceneOptions = {}): PutScene {
  const target = options.target ?? targetItem([]);
  const bundle = chuteBundle({
    items: [target, ...(options.items ?? [putItem()])],
    puzzles: options.puzzleDefinitions ?? [],
  });
  const state = chuteState({
    ...(options.roomId !== undefined && { roomId: options.roomId }),
    inventory: options.inventory ?? [PUT_ITEM_ID],
    roomInventory: options.roomInventory ?? {
      [SERVANTS_HALL_ID]: [target.id],
    },
    ...(options.flags !== undefined && { flags: options.flags }),
    ...(options.puzzleStates !== undefined && {
      puzzles: options.puzzleStates,
    }),
    ...(options.progress !== undefined && { progress: options.progress }),
  });
  return { bundle, state };
}

// A state snapshot for "state unchanged" assertions: ownership, lives, flags
// and every room inventory, compared as one string.
export function stateSnapshot(state: GameState): string {
  return JSON.stringify({
    inventory: state.player.inventory,
    lives: state.player.lives,
    flags: state.flags,
    rooms: state.rooms,
  });
}
