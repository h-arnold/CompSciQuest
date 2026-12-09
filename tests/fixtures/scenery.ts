// Deterministic in-memory scenery fixtures for the S3 red tests
// (scoped-names-and-variants.md §5; branch-matrix RS-01..RS-04,
// ROOM-SCENERY-03, SCENERY-VARIANT-01, VT-07, VT-13, GAP-VT-02). Every room is a
// declared literal through the canonical RoomDefinition.scenery field: no
// authored YAML, browser storage, wall clock, Math.random or network is read.
import type { ConditionalText } from '../../src/content/ConditionalText';
import type { ContentBundle } from '../../src/content/ContentBundle';
import { loadContent } from '../../src/content/index';
import type { ScopedAlias } from '../../src/content/NameScope';
import type { RoomDefinition } from '../../src/content/RoomDefinition';
import type { SceneryDefinition } from '../../src/content/SceneryDefinition';
import type { GameState } from '../../src/core/GameState';
import type { TurnContext } from '../../src/core/TurnContext';
import { makeTurnContext } from './parser';
import {
  catalogueOf,
  makeBundle,
  makeRuntimeState,
  makeStateDto,
} from './persistence';

export interface SceneryEntryFixture {
  readonly id: string;
  readonly aliases: readonly ScopedAlias[];
  readonly description?: ConditionalText;
}

export interface SceneryRoomFixture {
  readonly id: string;
  readonly scenery: readonly SceneryEntryFixture[];
}

// The canonical RoomDefinition.scenery field (plan §5), typed as the DTO so a
// malformed entry is a compile error rather than an unchecked runtime value.
export function roomWithScenery(
  room: RoomDefinition,
  scenery: readonly SceneryDefinition[],
): RoomDefinition {
  return { ...room, scenery };
}

// One real card scenery entry from the generated bundle, so a fixture reuses
// the canonical ID, aliases and description instead of re-declaring its prose.
export function generatedScenery(id: string): SceneryDefinition {
  const found = loadContent()
    .rooms.all.flatMap((room) => room.scenery ?? [])
    .find((entry) => entry.id === id);
  if (found === undefined) {
    throw new Error(`The generated bundle must declare scenery '${id}'.`);
  }
  return found;
}

// Attach scenery to one room card, creating a minimal card when the fixture
// bundle does not declare that room yet and keeping every other room as it is.
export function withRoomScenery(
  bundle: ContentBundle,
  roomId: string,
  scenery: readonly SceneryDefinition[],
): ContentBundle {
  const rooms = bundle.rooms.all;
  const existing = rooms.find((room) => room.id === roomId);
  const nextRooms =
    existing === undefined
      ? [
          ...rooms,
          roomWithScenery(
            {
              id: roomId,
              title: roomId,
              description: `The ${roomId}.`,
              exits: [],
              entryEffects: [],
              score: 0,
            },
            scenery,
          ),
        ]
      : rooms.map((room) =>
          room.id === roomId
            ? roomWithScenery(room, [...(room.scenery ?? []), ...scenery])
            : room,
        );
  return { ...bundle, rooms: catalogueOf(nextRooms) };
}

export function sceneryBundle(
  rooms: readonly SceneryRoomFixture[],
): ContentBundle {
  const base = makeBundle();
  return {
    ...base,
    rooms: catalogueOf(
      rooms.map((room) =>
        roomWithScenery(
          {
            id: room.id,
            title: room.id,
            description: `The ${room.id}.`,
            exits: [],
            entryEffects: [],
            score: 0,
          },
          room.scenery.map((entry) => ({
            id: entry.id,
            aliases: entry.aliases,
            description: entry.description ?? `The ${entry.id} waits here.`,
          })),
        ),
      ),
    ),
  };
}

export function sceneryState(
  roomId: string,
  flags: Readonly<Record<string, boolean>> = {},
): GameState {
  return makeRuntimeState(
    makeStateDto({
      player: {
        position: {
          worldId: 'world-stub',
          areaId: 'area-stub',
          roomId,
        },
        inventory: [],
        lives: 3,
      },
      rooms: { [roomId]: { inventory: [] } },
      flags: { ...flags },
    }),
  );
}

export interface SceneryContextOptions {
  readonly bundle: ContentBundle;
  readonly state: GameState;
  readonly command?: TurnContext['command'];
}

export function sceneryContext({
  bundle,
  state,
  command,
}: SceneryContextOptions): TurnContext {
  return makeTurnContext({
    bundle,
    state,
    ...(command !== undefined && { command }),
  });
}
