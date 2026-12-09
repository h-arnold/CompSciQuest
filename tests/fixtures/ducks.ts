// Deterministic in-memory fixtures for the duck-collection seam (areas.md §3).
// Synthetic IDs only: no CLIVE card is authored in this slice, and no real
// storage, clock, randomness, file system or network is used.
import { expect } from 'vitest';
import type { Game } from '../../src/application/Game';
import type { GameViewData } from '../../src/application/GameViewData';
import type { SaveDto } from '../../src/application/SaveDto';
import type { SaveManager } from '../../src/application/SaveManager';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import type { Command } from '../../src/core/commands/Command';
import { getCommandHandler } from '../../src/core/commands/verbs/index';
import { createEffectApplier } from '../../src/core/effects/EffectApplier';
import type { Effect } from '../../src/core/effects/Effect';
import type { GameEvent } from '../../src/core/events/GameEvent';
import type {
  GameState,
  GameStateDto,
  RuntimeGameState,
} from '../../src/core/GameState';
import type { TurnContext } from '../../src/core/TurnContext';
import { scopedAliases } from './aliases';
import { LOCAL_START_ROOM_ID, localBundle } from './localBundle';
import {
  catalogueOf,
  FakeRandom,
  FIXED_ISO,
  makeGameDependencies,
  makeRuntimeState,
  makeStateDto,
  type GameDependencies,
} from './persistence';
import { noOpSlotStubs } from './slots';
import { loadSeam } from './seams';
import { makeViewData } from './ui';

// Synthetic IDs — the approved CLIVE card is deliberately NOT used (DUCK-59).
export const DUCK_ITEM_ID = 'item-duck-test';
export const DUCK_NAME = 'CLIVE';
export const DUCK_ALIASES: readonly string[] = [
  'clive',
  'duckling',
  'yellow duckling',
];
export const FIXTURE_ITEM_ID = 'item-fixture-test';
export const FIXTURE_NAME = 'practice cabinet';
export const KEY_ITEM_ID = 'item-key-test';
export const BLOCK_ITEM_ID = 'item-block-test';
export const NPC_ID = 'npc-1';
export const START_ROOM_ID = LOCAL_START_ROOM_ID;
export { LOCAL_NORTH_ROOM_ID as NORTH_ROOM_ID } from './localBundle';

// Generated copy is pinned once at its source of truth (testing.md §Generated
// copy); every other test derives the line through these helpers.
export function revealLine(names: readonly string[]): string {
  return names.length === 0
    ? 'You open it.'
    : `You open it. Inside: ${names
        .map((name) => '**' + name + '**')
        .join(', ')}.`;
}
export function ducksLine(collected: number, total: number): string {
  return `Ducks collected: ${collected} / ${total}`;
}
export function collectedFlag(itemId: string): string {
  return `collected:${itemId}`;
}
export function openedFlag(fixtureId: string): string {
  return `open:${fixtureId}`;
}
export function unlockedFlag(fixtureId: string): string {
  return `unlocked:${fixtureId}`;
}

// Contract-only extension: `collection?: 'duck'` is not on ItemDefinition at
// baseline. Tests assert it with toHaveProperty as well as through this type.
export interface MarkedItemDefinition extends ItemDefinition {
  readonly collection?: 'duck';
}

export interface DuckViewData extends GameViewData {
  readonly ducksCollected?: number;
  readonly ducksTotal?: number;
}

export function markedItem(
  overrides: Partial<MarkedItemDefinition> = {},
): MarkedItemDefinition {
  return {
    id: DUCK_ITEM_ID,
    name: DUCK_NAME,
    aliases: scopedAliases(...DUCK_ALIASES),
    portable: true,
    description: 'A tiny yellow resin duckling with a name inked underneath.',
    initialRoom: START_ROOM_ID,
    collection: 'duck',
    ...overrides,
  };
}

export function unmarkedItem(
  overrides: Partial<ItemDefinition> = {},
): ItemDefinition {
  return {
    id: DUCK_ITEM_ID,
    name: 'Unmarked item',
    aliases: scopedAliases('unmarked'),
    portable: true,
    description: 'An ordinary item with no collection marker.',
    initialRoom: START_ROOM_ID,
    ...overrides,
  };
}

export function fixtureItem(
  overrides: Partial<ItemDefinition> = {},
): ItemDefinition {
  return {
    id: FIXTURE_ITEM_ID,
    name: FIXTURE_NAME,
    aliases: scopedAliases('cabinet', 'demo cabinet'),
    portable: false,
    description: 'A small practice cabinet with a stubborn lock.',
    initialRoom: START_ROOM_ID,
    fixture: 'container',
    ...overrides,
  };
}

function plainItem(id: string, name: string): ItemDefinition {
  return {
    id,
    name,
    aliases: scopedAliases(name.toLowerCase().replaceAll(' ', '-')),
    portable: true,
    description: `A ${name.toLowerCase()} used for practice.`,
    initialRoom: START_ROOM_ID,
  };
}

export function duckBundle(
  items: readonly ItemDefinition[] = [markedItem()],
): ContentBundle {
  return { ...localBundle, items: catalogueOf([...items]) };
}

// Fixture-owning bundle: a non-portable cabinet holding the marked item, plus
// the practice key and block needed for the established cabinet cycle.
export function fixtureBundle(): ContentBundle {
  return duckBundle([
    fixtureItem(),
    markedItem({ initialRoom: FIXTURE_ITEM_ID }),
    plainItem(KEY_ITEM_ID, 'Practice key'),
    plainItem(BLOCK_ITEM_ID, 'Practice block'),
  ]);
}

export function duckFreeBundle(): ContentBundle {
  return { ...localBundle, items: catalogueOf([]) };
}

// State that already records a fixture owner, so visibility/verb tests do not
// depend on createInitial() having learned about fixture owners.
export function fixtureState(
  flags: Readonly<Record<string, boolean>> = {},
  playerInventory: readonly string[] = [],
): GameState {
  const base = makeStateDto();
  return makeRuntimeState(
    makeStateDto({
      player: { ...base.player, inventory: [...playerInventory] },
      rooms: {
        [START_ROOM_ID]: { inventory: [FIXTURE_ITEM_ID] },
        [FIXTURE_ITEM_ID]: { inventory: [DUCK_ITEM_ID] },
      },
      flags: { ...flags },
    }),
  );
}

export function ownersOf(state: GameState, itemId: string): string[] {
  const owners: string[] = [];
  if (state.player.inventory.includes(itemId)) owners.push('player');
  for (const [id, npc] of Object.entries(state.npcs)) {
    if (npc.inventory.includes(itemId)) owners.push(id);
  }
  for (const [id, room] of Object.entries(state.rooms)) {
    if (room.inventory.includes(itemId)) owners.push(id);
  }
  return owners;
}

export function turnContext(
  command: Command,
  state: GameState,
  bundle: ContentBundle,
): TurnContext {
  return {
    turn: 1,
    state,
    bundle,
    random: new FakeRandom(),
    command,
  };
}

export function runHandler(
  command: Command,
  state: GameState,
  bundle: ContentBundle,
): readonly Effect[] {
  const handler = getCommandHandler(command);
  expect(
    handler,
    `a canonical handler must exist for the ${command.kind} command`,
  ).toBeTypeOf('function');
  return handler!(command, turnContext(command, state, bundle));
}

export function applyEffects(
  state: GameState,
  effects: readonly Effect[],
  bundle: ContentBundle,
): readonly GameEvent[] {
  const applier = createEffectApplier(state, {
    random: new FakeRandom(),
    bundle,
  });
  return effects.flatMap((effect) => [...applier.apply(effect)]);
}

export function effectMessages(effects: readonly Effect[]): string[] {
  return effects.flatMap((effect) =>
    effect.kind === 'message' ? [effect.text] : [],
  );
}

export function eventMessages(events: readonly GameEvent[]): string[] {
  return events.flatMap((event) =>
    event.type === 'message' ? [event.text] : [],
  );
}

export interface ItemVisibilityLike {
  ownerOf(state: GameState, itemId: string): string | undefined;
  visibleInRoom(state: GameState, bundle: ContentBundle): ReadonlySet<string>;
}

export async function loadItemVisibility(): Promise<ItemVisibilityLike> {
  const module: Partial<{ itemVisibility: ItemVisibilityLike }> =
    await import('../../src/core/commands/ItemVisibility');
  expect(
    module.itemVisibility,
    'itemVisibility must be exported from src/core/commands/ItemVisibility.ts (application-and-ui.md §5.2)',
  ).toBeDefined();
  expect(module.itemVisibility?.visibleInRoom).toBeTypeOf('function');
  expect(module.itemVisibility?.ownerOf).toBeTypeOf('function');
  return module.itemVisibility as ItemVisibilityLike;
}

export type CreateInitial = (bundle: ContentBundle) => RuntimeGameState;

export function loadCreateInitial(): Promise<CreateInitial> {
  return loadSeam<CreateInitial>(
    '../../src/core/GameState',
    'createInitial',
    'storage-schema.md §9 — createInitial(bundle) seeds state from the injected bundle',
  );
}

export function duckViewData(
  overrides: Partial<DuckViewData> = {},
): DuckViewData {
  return { ...makeViewData(), ...overrides };
}

export interface DuckGameHarness {
  readonly game: Game;
  readonly savedStates: GameStateDto[];
  submit(raw: string): readonly GameEvent[];
}

export async function makeDuckGame(
  bundle: ContentBundle,
  initialState?: GameState,
): Promise<DuckGameHarness> {
  const savedStates: GameStateDto[] = [];
  const saveManager: SaveManager = {
    ...noOpSlotStubs,
    buildDto: (state): SaveDto => ({ version: 1, savedAt: FIXED_ISO, state }),
    save: (state): void => {
      savedStates.push(state);
    },
    load: () => ({ ok: false, reason: 'invalid-json' }),
    validate: () => ({ ok: false, reason: 'invalid-json' }),
    restore: () => makeRuntimeState(),
  };
  const dependencies: GameDependencies = makeGameDependencies({
    bundle,
    saveManager,
    ...(initialState !== undefined && { initialState }),
  });
  const createGame = await loadSeam<(d: GameDependencies) => Game>(
    '../../src/application/Game',
    'createGame',
    'application-and-ui.md §4 — createGame builds the canonical façade',
  );
  const game = createGame(dependencies);
  return { game, savedStates, submit: (raw) => game.submit(raw) };
}
