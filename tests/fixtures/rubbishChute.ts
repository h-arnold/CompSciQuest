// Deterministic in-memory fixtures for the rubbish-chute slice (matrix rows
// RC-CMD-*, RC-PUT-* and RC-HAZ-*). Every collaborator is injected: no authored
// YAML, real storage, clock, Math.random, network or production file is used.
import type { ActorDefinition } from '../../src/content/ActorDefinition';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import type { RoomDefinition } from '../../src/content/RoomDefinition';
import type { GameState, GameStateDto } from '../../src/core/GameState';
import type { Hazard } from '../../src/core/hazards/Hazard';
import type { NpcStateDto } from '../../src/core/NpcStateDto';
import type { Puzzle } from '../../src/core/puzzles/Puzzle';
import { scopedAliases } from './aliases';
import { LOCAL_AREA_ID, LOCAL_WORLD_ID } from './localBundle';
import { hazard, mechanicsBundle } from './mechanics';
import { catalogueOf, makeRuntimeState, makeStateDto } from './persistence';

export const CHUTE_ID = 'item-rubbish-chute';
export const CARTRIDGE_ID = 'item-comic-sans-cartridge';
export const PEBBLE_ID = 'item-pebble';
export const BELL_BOARD_ID = 'item-bell-board';
export const FLOOR_PLATE_ID = 'item-floor-plate';
export const SHED_PLATE_ID = 'item-shed-plate';
export const PLATE_FRAME_ID = 'scenery-plate-frame';
export const MAID_ID = 'npc-maid';
export const CHUTE_HAZARD_ID = 'hazard-rubbish-chute';
export const PROTECTED_FLAG = 'relic-wanted';
export const RELIC_ID = 'item-protected-relic';
export const RELIC_PUZZLE_ID = 'puzzle-protected-relic';

export const SERVANTS_HALL_ID = 'room-servants-hall';
export const ENTRANCE_HALL_ID = 'room-entrance-hall';
export const WARP_WALK_ID = 'room-warp-walk';
export const COLOUR_COURT_ID = 'room-colour-court';

function room(id: string, title: string, description: string): RoomDefinition {
  return { id, title, description, exits: [], entryEffects: [], score: 0 };
}

export function chuteRooms(): readonly RoomDefinition[] {
  return [
    room(
      SERVANTS_HALL_ID,
      "Servants' Hall",
      'The servants bustle between the bells.',
    ),
    room(
      ENTRANCE_HALL_ID,
      'Entrance Hall',
      'The front door waits at the end of the hall.',
    ),
    room(WARP_WALK_ID, 'Warp Walk', 'The glass sections line the walk.'),
    room(COLOUR_COURT_ID, 'Colour Court', 'The plate frame stands here.'),
  ];
}

export const CHUTE_CARD_LINE =
  'The chute swallows the offering with a distant clatter.';
export const CARTRIDGE_CARD_LINE =
  'The cartridge clicks into the chute and grants a cheerful extra life.';
export const CARTRIDGE_USE_LINE =
  'The cartridge is better spent in the chute than waved about.';

export function chuteItem(
  overrides: Partial<ItemDefinition> = {},
): ItemDefinition {
  return {
    id: CHUTE_ID,
    name: 'rubbish chute',
    aliases: scopedAliases(
      'chute',
      'rubbish chute',
      'bin chute',
      'kitchen chute',
    ),
    portable: false,
    description: 'A narrow chute opens in the wall.',
    initialRoom: SERVANTS_HALL_ID,
    interactionText: { success: CHUTE_CARD_LINE },
    // The migrated card owns both chute put rows and the runtime reads them
    // from the target item, so they outrank the remaining table rows
    // (targeted-puts plan §2.2, §4 Slice 4). The cartridge is the put item,
    // not the target, so cartridgeItem() carries none of these rows.
    targetedPuts: [
      { roomId: SERVANTS_HALL_ID, destroysItem: true, speaksTargetText: true },
      {
        itemId: CARTRIDGE_ID,
        roomId: SERVANTS_HALL_ID,
        destroysItem: true,
        speaksItemText: true,
        effects: [
          { kind: 'change-lives', delta: 1, reason: 'cartridge reward' },
        ],
      },
    ],
    ...overrides,
  };
}

export function cartridgeItem(
  overrides: Partial<ItemDefinition> = {},
): ItemDefinition {
  return {
    id: CARTRIDGE_ID,
    name: 'comic sans cartridge',
    aliases: scopedAliases('cartridge', 'comic sans cartridge'),
    portable: true,
    description: 'A cartridge of cheerful lettering.',
    initialRoom: SERVANTS_HALL_ID,
    interactionText: { success: CARTRIDGE_CARD_LINE },
    useText: { success: CARTRIDGE_USE_LINE },
    ...overrides,
  };
}

export function pebbleItem(): ItemDefinition {
  return {
    id: PEBBLE_ID,
    name: 'pebble',
    aliases: scopedAliases('pebble'),
    portable: true,
    description: 'A plain grey pebble.',
    initialRoom: SERVANTS_HALL_ID,
  };
}

export function bellBoardItem(): ItemDefinition {
  return {
    id: BELL_BOARD_ID,
    name: 'bell board',
    aliases: scopedAliases('bell board', 'board'),
    portable: false,
    description: 'A board of labelled bell pulls.',
    initialRoom: SERVANTS_HALL_ID,
  };
}

export function floorPlateItem(): ItemDefinition {
  return {
    id: FLOOR_PLATE_ID,
    name: 'floor plate',
    aliases: scopedAliases('floor plate'),
    portable: true,
    description: 'A loose plate from the floor.',
    initialRoom: SERVANTS_HALL_ID,
  };
}

export function shedPlateItem(): ItemDefinition {
  return {
    id: SHED_PLATE_ID,
    name: 'shed plate',
    aliases: scopedAliases('shed plate'),
    portable: true,
    description: 'A shed plate cut for a diamond slot.',
    initialRoom: COLOUR_COURT_ID,
  };
}

// The relic is wanted by an unsolved puzzle through the flag its targeted use
// writes, so PuzzleItemProtection can derive the protection from live state.
export function protectedRelicItem(): ItemDefinition {
  return {
    id: RELIC_ID,
    name: 'protected relic',
    aliases: scopedAliases('relic', 'protected relic'),
    portable: true,
    description: 'A relic a puzzle still wants.',
    initialRoom: SERVANTS_HALL_ID,
    targetedUses: [
      {
        targetId: CHUTE_ID,
        roomId: SERVANTS_HALL_ID,
        effects: [{ kind: 'set-flag', flag: PROTECTED_FLAG, value: true }],
      },
    ],
  };
}

export function relicPuzzle(): Puzzle {
  return {
    id: RELIC_PUZZLE_ID,
    requirements: [{ kind: 'flag-set', flag: PROTECTED_FLAG }],
    onSolve: [],
    score: 0,
    dependsOn: [],
  };
}

export function maidActor(): ActorDefinition {
  return {
    id: MAID_ID,
    aliases: scopedAliases('maid'),
    initialStateId: 'idle',
  };
}

export function maidState(): NpcStateDto {
  return { stateId: 'idle', knownTopics: [], inventory: [], topicUses: {} };
}

export interface ChuteBundleOptions {
  readonly items?: readonly ItemDefinition[];
  readonly actors?: readonly ActorDefinition[];
  readonly hazards?: readonly Hazard[];
  readonly puzzles?: readonly Puzzle[];
}

export function chuteBundle(options: ChuteBundleOptions = {}): ContentBundle {
  const base = mechanicsBundle(options.hazards ?? [], options.puzzles ?? []);
  const rooms = [...base.rooms.all, ...chuteRooms()];
  const roomIds = rooms.map((entry) => entry.id);
  return {
    ...base,
    items: catalogueOf(options.items ?? [chuteItem()]),
    actors: catalogueOf(options.actors ?? []),
    rooms: catalogueOf(rooms),
    areas: catalogueOf(
      base.areas.all.map((area) =>
        area.id === LOCAL_AREA_ID
          ? { ...area, roomIds: [...new Set([...area.roomIds, ...roomIds])] }
          : area,
      ),
    ),
  };
}

export interface ChuteStateOptions {
  readonly roomId?: string;
  readonly inventory?: readonly string[];
  readonly lives?: number;
  readonly roomInventory?: Readonly<Record<string, readonly string[]>>;
  readonly flags?: Readonly<Record<string, boolean>>;
  readonly npcs?: GameStateDto['npcs'];
  readonly puzzles?: GameStateDto['puzzles'];
  readonly hazards?: GameStateDto['hazards'];
  readonly progress?: GameStateDto['progress'];
}

const BASE_ROOM_INVENTORY: Readonly<Record<string, readonly string[]>> = {
  [SERVANTS_HALL_ID]: [CHUTE_ID],
  [ENTRANCE_HALL_ID]: [],
  [WARP_WALK_ID]: [],
  [COLOUR_COURT_ID]: [],
  'room-stub-start': [],
  'room-stub-north': [],
};

export function chuteState(options: ChuteStateOptions = {}): GameState {
  const roomInventory = { ...BASE_ROOM_INVENTORY, ...options.roomInventory };
  const rooms: Record<string, { inventory: string[] }> = {};
  for (const [roomId, inventory] of Object.entries(roomInventory)) {
    rooms[roomId] = { inventory: [...inventory] };
  }
  return makeRuntimeState(
    makeStateDto({
      player: {
        position: {
          worldId: LOCAL_WORLD_ID,
          areaId: LOCAL_AREA_ID,
          roomId: options.roomId ?? SERVANTS_HALL_ID,
        },
        inventory: [...(options.inventory ?? [])],
        lives: options.lives ?? 3,
      },
      rooms,
      flags: { ...options.flags },
      ...(options.npcs && { npcs: options.npcs }),
      ...(options.puzzles && { puzzles: options.puzzles }),
      ...(options.hazards && { hazards: options.hazards }),
      ...(options.progress && { progress: options.progress }),
    }),
  );
}

export const CHUTE_HAZARD_MESSAGE =
  'The chute tips you down into the entrance hall.';

export function chuteHazard(overrides: Partial<Hazard> = {}): Hazard {
  return hazard({
    id: CHUTE_HAZARD_ID,
    trigger: { kind: 'on-item-used', itemId: CHUTE_ID },
    when: { kind: 'in-room', roomId: SERVANTS_HALL_ID },
    effects: [
      { kind: 'message', text: CHUTE_HAZARD_MESSAGE },
      { kind: 'change-lives', delta: -1, reason: 'the rubbish chute' },
      {
        kind: 'move-player',
        roomId: ENTRANCE_HALL_ID,
        reason: 'the rubbish chute',
      },
    ],
    ...overrides,
  });
}
