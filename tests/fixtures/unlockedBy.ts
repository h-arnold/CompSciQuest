// Deterministic in-memory fixture for the `unlockedBy` gate and unlock-handler
// rows (UL-03..UL-05, UL-12, UL-13, UL-23..UL-27). Every object is a test
// literal: no authored YAML, real storage, wall clock, Math.random, network or
// file system is used. `unlockedBy` is the canonical ItemDefinition field that
// replaced the removed per-key `unlockKeys` rows; `unlockText` stays.
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import type { Command } from '../../src/core/commands/Command';
import type { Effect } from '../../src/core/effects/Effect';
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

export const UK_WORLD_ID = 'world-fixture-locks';
export const UK_AREA_ID = 'area-fixture-locks';
export const UK_ROOM_ID = 'room-fixture-lock-hall';

export const UK_TARGET_ID = 'item-fixture-practice-cabinet';
export const UK_TARGET_NAME = 'Practice cabinet';
export const UK_KEY_A_ID = 'item-fixture-practice-key';
export const UK_KEY_A_NAME = 'Practice key';
export const UK_KEY_B_ID = 'item-fixture-silver-key';
export const UK_KEY_B_NAME = 'Silver key';
export const UK_KEY_C_ID = 'item-fixture-iron-key';
export const UK_KEY_C_NAME = 'Iron key';

export const UK_UNLOCK_FLAG = `unlocked:${UK_TARGET_ID}`;
export const UK_OPEN_FLAG = `open:${UK_TARGET_ID}`;

// The fixture fields the unified-locking plan adds to an item card. They are
// attached through a spread so each test declares only the fields it needs and
// an absent field stays absent at runtime instead of becoming an `undefined` key.
export interface FixtureFields {
  readonly fixture?: 'door' | 'container';
  readonly lockable?: boolean;
  readonly locked?: boolean;
  readonly unlockedBy?: readonly string[];
}

export function fixtureItem(
  id: string,
  name: string,
  extra: Record<string, unknown> = {},
): ItemDefinition {
  return {
    id,
    name,
    aliases: scopedAliases(name.toLowerCase()),
    portable: true,
    description: `${name}.`,
    initialRoom: UK_ROOM_ID,
    ...extra,
  } as ItemDefinition;
}

export function withFields(
  item: ItemDefinition,
  fields: FixtureFields,
): ItemDefinition {
  const extra: Record<string, unknown> = {};
  if (fields.fixture !== undefined) extra['fixture'] = fields.fixture;
  if (fields.lockable !== undefined) extra['lockable'] = fields.lockable;
  if (fields.locked !== undefined) extra['locked'] = fields.locked;
  if (fields.unlockedBy !== undefined) extra['unlockedBy'] = fields.unlockedBy;
  return { ...item, ...extra };
}

export function withUnlockedBy(
  item: ItemDefinition,
  keys: readonly string[] | undefined,
): ItemDefinition {
  return keys === undefined ? item : withFields(item, { unlockedBy: keys });
}

export function itemsBundle(items: readonly ItemDefinition[]): ContentBundle {
  const base = makeBundle();
  return { ...base, items: catalogueOf(items) };
}

export interface SceneOptions {
  readonly inventory?: readonly string[];
  readonly roomInventory?: readonly string[];
  readonly flags?: Readonly<Record<string, boolean>>;
}

export function sceneState(options: SceneOptions = {}): GameState {
  return makeRuntimeState(
    makeStateDto({
      player: {
        position: {
          worldId: UK_WORLD_ID,
          areaId: UK_AREA_ID,
          roomId: UK_ROOM_ID,
        },
        inventory: [...(options.inventory ?? [])],
        lives: 3,
      },
      rooms: {
        [UK_ROOM_ID]: { inventory: [...(options.roomInventory ?? [])] },
      },
      flags: { ...options.flags },
    }),
  );
}

export function makeUnlockCommand(
  itemId: string,
  targetId: string = UK_TARGET_ID,
): Command {
  return { kind: 'unlock', itemId, targetId };
}

export async function handleCommand(
  table: VerbTableLike,
  command: Command,
  state: GameState,
  bundle: ContentBundle,
): Promise<readonly Effect[]> {
  const context: TurnContext = {
    turn: state.turn,
    state,
    bundle,
    random: new FakeRandom([0]),
    command,
  };
  const handler = table.getCommandHandler(command);
  if (handler === undefined) {
    throw new Error(`no verb handler registered for '${command.kind}'`);
  }
  return handler(command, context);
}

export function messageTextsOf(effects: readonly Effect[]): string[] {
  const texts: string[] = [];
  for (const effect of effects) {
    if (effect.kind === 'message') texts.push(effect.text);
  }
  return texts;
}

export function flagEffectsOf(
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
