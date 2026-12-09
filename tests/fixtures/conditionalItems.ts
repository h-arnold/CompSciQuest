// Deterministic fixture for conditional item text (feature-32 S4;
// conditional-text.md §Runtime contract and §Read sites). Content is built
// directly here, bypassing authoring validation. Fixture items are built as
// raw records through the one `ctItem()` cast below, confined to fixture
// construction, so fixtures can deliberately omit fields or set them to
// `undefined` (the CT-ITEM-01 omitted-description case). No storage, clock,
// randomness or file system is read;
// randomness is the injected FakeRandom. Engine-constant interaction rows
// (AUTHORED_USES, TAKE_INTERACTIONS) are driven by their real item and room
// IDs, read from interactionTables.ts, so the fixture never drifts from the
// tables the runtime matches.
import { expect } from 'vitest';
import type { ActorDefinition } from '../../src/content/ActorDefinition';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type {
  ConditionalText,
  TextVariant,
} from '../../src/content/ConditionalText';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import type { Command } from '../../src/core/commands/Command';
import { getCommandHandler } from '../../src/core/commands/verbs/index';
import type { Effect } from '../../src/core/effects/Effect';
import type { GameState, GameStateDto } from '../../src/core/GameState';
import type { ActorState } from '../../src/core/npcs/ActorState';
import type { Condition } from '../../src/core/rules/Condition';
import type { TurnContext } from '../../src/core/TurnContext';
import {
  catalogueOf,
  FakeRandom,
  makeBundle,
  makeRuntimeState,
  makeStateDto,
} from './persistence';

export const CT_ROOM = 'room-ct-items';
export const LIT_FLAG = 'ct-lamp-lit';

// One conditional-text block: a default plus ordered variants.
export function block(
  defaultText: string,
  variants: readonly TextVariant[] = [],
): ConditionalText {
  return { default: defaultText, variants };
}

export function litVariant(text: string, flag: string = LIT_FLAG): TextVariant {
  const when: Condition = { kind: 'flag-set', flag };
  return { when, text };
}

export const CT_ITEM_ID = 'item-ct-object';

// Overrides are a raw record, so an alias entry may still arrive as a plain
// string; canonicalise it the way the adapter does (world default) before the
// one cast below. Non-array values stay untouched, so a deliberate
// `undefined` still reaches the item.
function canonicalAliases(value: unknown): unknown {
  return Array.isArray(value)
    ? value.map((entry) =>
        typeof entry === 'string'
          ? { name: entry, scope: { kind: 'world' } }
          : entry,
      )
    : value;
}

// One fixture item. Overrides are a raw record so fixtures can deliberately
// build raw records the typed `ItemDefinition` cannot express, including an
// omitted or `undefined` description; the single cast through `unknown` here
// is the only place that knows.
export function ctItem(
  overrides: Readonly<Record<string, unknown>> = {},
): ItemDefinition {
  const base: Record<string, unknown> = {
    id: CT_ITEM_ID,
    name: 'ct object',
    aliases: canonicalAliases(['ct object', 'object']),
    portable: true,
    description: 'A ct object.',
    initialRoom: CT_ROOM,
  };
  const merged = { ...base, ...overrides };
  return {
    ...merged,
    aliases: canonicalAliases(merged['aliases']),
  } as unknown as ItemDefinition;
}

export interface CtBundleOptions {
  readonly actors?: readonly ActorDefinition[];
  readonly actorStates?: readonly ActorState[];
}

// Puzzles and hazards are emptied so puzzle-item protection can never refuse a
// put the row-matching paths under test are meant to reach.
export function ctBundle(
  items: readonly ItemDefinition[],
  options: CtBundleOptions = {},
): ContentBundle {
  const base = makeBundle();
  return {
    ...base,
    items: catalogueOf(items),
    puzzles: catalogueOf([]),
    hazards: catalogueOf([]),
    ...(options.actors !== undefined && {
      actors: catalogueOf(options.actors),
    }),
    ...(options.actorStates !== undefined && {
      actorStates: catalogueOf(options.actorStates),
    }),
  };
}

export interface CtStateOptions {
  readonly roomId?: string;
  readonly flags?: Readonly<Record<string, boolean>>;
  readonly inventory?: readonly string[];
  readonly roomInventory?: Readonly<Record<string, readonly string[]>>;
  readonly npcs?: GameStateDto['npcs'];
}

// The player stands in `roomId` (default the fixture room). Room inventories
// start empty apart from the entries the caller declares.
export function ctState(options: CtStateOptions = {}): GameState {
  const roomId = options.roomId ?? CT_ROOM;
  const rooms: Record<string, { inventory: string[] }> = {
    [roomId]: { inventory: [] },
  };
  const roomEntries = Object.entries(options.roomInventory ?? {});
  for (const [id, inventory] of roomEntries) {
    rooms[id] = { inventory: [...inventory] };
  }
  return makeRuntimeState(
    makeStateDto({
      player: {
        position: {
          worldId: 'world-stub',
          areaId: 'area-stub',
          roomId,
        },
        inventory: [...(options.inventory ?? [])],
        lives: 3,
      },
      rooms,
      flags: { ...options.flags },
      ...(options.npcs !== undefined && { npcs: options.npcs }),
    }),
  );
}

export function ctContext(
  state: GameState,
  bundle: ContentBundle,
  command: Command,
): TurnContext {
  return {
    turn: state.turn,
    state,
    bundle,
    random: new FakeRandom([0]),
    command,
  };
}

// Run the canonical verb handler for a command and return its effects.
// Handlers return effects and never mutate state, so callers can snapshot the
// state before the call and prove it unchanged after.
export function handleWith(
  state: GameState,
  bundle: ContentBundle,
  command: Command,
): readonly Effect[] {
  const handler = getCommandHandler(command);
  expect(handler, `a verb handler must exist for '${command.kind}'`).toBeTypeOf(
    'function',
  );
  return handler?.(command, ctContext(state, bundle, command)) ?? [];
}

export type MessageEffect = Extract<Effect, { kind: 'message' }>;

export function messagesOf(effects: readonly Effect[]): readonly string[] {
  return effects.flatMap((effect) =>
    effect.kind === 'message' ? [effect.text] : [],
  );
}

export function stateSnapshot(state: GameState): string {
  return JSON.stringify(state);
}
