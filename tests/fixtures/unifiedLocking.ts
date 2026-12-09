// Shared deterministic harness for the unified-locking verb tests (UL-14..UL-41).
// Every value is an in-memory test literal: no authored YAML, real storage, wall
// clock, Math.random or network. Item extras are spread so each test declares
// only the optional ItemDefinition fields it needs on top of the shared literal.
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import type { Command } from '../../src/core/commands/Command';
import type { Effect } from '../../src/core/effects/Effect';
import type { GameState } from '../../src/core/GameState';
import { scopedAliases } from './aliases';
import {
  loadVerbTable,
  makeParserBundle,
  makeTurnContext,
} from '../fixtures/parser';
import {
  catalogueOf,
  makeRuntimeState,
  makeStateDto,
} from '../fixtures/persistence';

export const ROOM = 'room-lock-lab';
export const DOOR = 'item-door-test';
export const CHEST = 'item-chest-test';
export const PLAIN = 'item-sign-test';
export const SHELF = 'item-shelf-test';
export const KEY = 'item-key-test';
export const CHILD = 'item-child-test';

export function item(
  id: string,
  name: string,
  extra: Record<string, unknown> = {},
): ItemDefinition {
  return {
    id,
    name,
    aliases: scopedAliases(name.toLowerCase()),
    portable: false,
    description: `${name} stands here.`,
    initialRoom: ROOM,
    ...extra,
  } as ItemDefinition;
}

export function portable(id: string, name: string): ItemDefinition {
  return item(id, name, { portable: true });
}

export function bundleWith(items: readonly ItemDefinition[]): ContentBundle {
  return { ...makeParserBundle(), items: catalogueOf(items) };
}

export interface StateOptions {
  readonly flags?: Readonly<Record<string, boolean>>;
  readonly inventory?: readonly string[];
  readonly roomInventory?: readonly string[];
  readonly room?: string;
  // Extra owner lists keyed by room or fixture ID, for contents the handler
  // reads from live state rather than from an authored initialRoom.
  readonly rooms?: Readonly<Record<string, readonly string[]>>;
}

function ownerRooms(
  rooms: Readonly<Record<string, readonly string[]>> | undefined,
): Record<string, { inventory: string[] }> {
  const owners: Record<string, { inventory: string[] }> = {};
  const entries = Object.entries(rooms ?? {});
  for (const [id, inventory] of entries) {
    owners[id] = { inventory: [...inventory] };
  }
  return owners;
}

export function stateWith(options: StateOptions = {}): GameState {
  const room = options.room ?? ROOM;
  return makeRuntimeState(
    makeStateDto({
      player: {
        position: {
          worldId: 'world-stub',
          areaId: 'area-stub',
          roomId: room,
        },
        inventory: [...(options.inventory ?? [])],
        lives: 3,
      },
      rooms: {
        [room]: { inventory: [...(options.roomInventory ?? [])] },
        ...ownerRooms(options.rooms),
      },
      flags: { ...options.flags },
    }),
  );
}

export function flagEffects(
  effects: readonly Effect[],
): { flag: string; value: boolean }[] {
  const flags: { flag: string; value: boolean }[] = [];
  for (const effect of effects) {
    if (effect.kind === 'set-flag') {
      flags.push({ flag: effect.flag, value: effect.value });
    }
  }
  return flags;
}

export function messagesOf(effects: readonly Effect[]): string[] {
  return effects.flatMap((effect) =>
    effect.kind === 'message' ? [effect.text] : [],
  );
}

export async function run(
  command: Command,
  state: GameState,
  bundle: ContentBundle,
): Promise<readonly Effect[]> {
  const table = await loadVerbTable();
  const handler = table.getCommandHandler(command);
  if (handler === undefined) {
    throw new Error(`no verb handler registered for '${command.kind}'`);
  }
  return handler(command, makeTurnContext({ state, bundle, command }));
}

export function snapshot(state: GameState): string {
  return JSON.stringify({
    flags: state.flags,
    inventory: state.player.inventory,
    rooms: state.rooms,
  });
}
