// Red tests for the generated-location-options model (slice S1).
// Covers E-GLO-10,11,12,20,21,22,23,30,31,32,33,34,35,36 and C-GLO-06 (builder side).
// Plan: docs/feature-plans/generated-location-options.md
import { describe, expect, it } from 'vitest';
import type { GameState } from '../../../src/core/GameState';
import type { World } from '../../../src/core/World';
import {
  makeBundle,
  makeRuntimeState,
  makeStateDto,
  catalogueOf,
} from '../../fixtures/persistence';

const LOCATIONS_SPECIFIER = '../../../src/core/locations/index';
const LOCATIONS_REASON =
  'feature plan "Generated location options" §Runtime contracts — src/core/locations/ owns the location domain builder';

type LocationOptionShape = {
  readonly direction: string;
  readonly state: string;
  readonly name: string;
  readonly note?: string;
  readonly emoji?: string;
};

type BuildLocationOptions = (arguments_: {
  readonly roomId: string;
  readonly state: GameState;
  readonly bundle: ReturnType<typeof makeBundle>;
  readonly world: World;
}) => readonly LocationOptionShape[];

async function loadBuilder(): Promise<BuildLocationOptions> {
  let imported: Record<string, unknown>;
  try {
    imported = await import(/* @vite-ignore */ LOCATIONS_SPECIFIER);
  } catch (error) {
    throw new Error(
      `Missing module ${LOCATIONS_SPECIFIER} — ${LOCATIONS_REASON}`,
      { cause: error },
    );
  }
  const function_ = imported['buildLocationOptions'];
  expect(
    function_,
    `buildLocationOptions must be exported from ${LOCATIONS_SPECIFIER} (${LOCATIONS_REASON})`,
  ).toBeTypeOf('function');
  return function_ as BuildLocationOptions;
}

const WORLD_ID = 'world-stub';
const AREA_A = 'area-a';
const AREA_B = 'area-b';
const ROOM_A1 = 'room-a1';
const ROOM_A2 = 'room-a2';
const ROOM_B1 = 'room-b1';

function makeState(flags: Record<string, boolean> = {}): GameState {
  return makeRuntimeState(
    makeStateDto({
      player: {
        position: { worldId: WORLD_ID, areaId: AREA_A, roomId: ROOM_A1 },
        inventory: [],
        lives: 3,
      },
      rooms: {
        [ROOM_A1]: { inventory: [] },
        [ROOM_A2]: { inventory: [] },
        [ROOM_B1]: { inventory: [] },
      },
      flags,
    }),
  );
}

function makeLocationBundle() {
  const base = makeBundle();
  return {
    ...base,
    areas: catalogueOf([
      {
        id: AREA_A,
        worldId: WORLD_ID,
        name: 'The Assistance Ward',
        roomIds: [ROOM_A1, ROOM_A2],
        startRoomId: ROOM_A1,
        lives: 3,
      },
      {
        id: AREA_B,
        worldId: WORLD_ID,
        name: 'Network Hub',
        roomIds: [ROOM_B1],
        startRoomId: ROOM_B1,
        lives: 3,
      },
    ]),
    rooms: catalogueOf([
      {
        id: ROOM_A1,
        title: 'Intake Desk',
        description: 'A desk.',
        exits: [
          {
            direction: 'south' as const,
            targetRoomId: ROOM_B1,
            preconditions: [],
            stateText: { open: 'Tutorial level' },
          },
          {
            direction: 'east' as const,
            targetRoomId: ROOM_A2,
            preconditions: [{ kind: 'flag-set' as const, flag: 'east-open' }],
            stateText: {
              open: 'The ward corridor',
              shut: 'The ward mark must be recorded first',
            },
          },
          {
            direction: 'north' as const,
            targetRoomId: ROOM_A2,
            preconditions: [],
          },
        ],
        entryEffects: [],
        score: 0,
      },
      {
        id: ROOM_A2,
        title: 'Side Room',
        description: 'A side room.',
        exits: [],
        entryEffects: [],
        score: 0,
      },
      {
        id: ROOM_B1,
        title: 'Hub Room',
        description: 'Hub.',
        exits: [],
        entryEffects: [],
        score: 0,
      },
    ]),
  };
}

function worldWith(canTraverse: (direction: string) => boolean): World {
  return {
    getRoom: () => {},
    canTraverse(exit) {
      return canTraverse(exit.direction);
    },
  };
}

describe('E-GLO location model (feature plan §State, §Destination name, §Player-facing line)', () => {
  it('E-GLO-10/11: derives open/shut state from canTraverse and maps to registry emoji', async () => {
    const buildLocationOptions = await loadBuilder();
    const bundle = makeLocationBundle();
    const state = makeState({ 'east-open': false });
    const world = worldWith((direction) => direction !== 'east');

    const options = buildLocationOptions({
      roomId: ROOM_A1,
      state,
      bundle,
      world,
    });
    const byDirection = new Map(
      options.map((option) => [option.direction, option]),
    );

    expect(byDirection.get('south')?.state).toBe('open');
    expect(byDirection.get('south')?.emoji).toBe('🔓');
    expect(byDirection.get('east')?.state).toBe('shut');
    expect(byDirection.get('east')?.emoji).toBe('🔒');
  });

  it('E-GLO-12: classifier gives a known registry state for each exit (first-match outcome is deterministic)', async () => {
    const buildLocationOptions = await loadBuilder();
    const bundle = makeLocationBundle();
    const state = makeState();
    const world = worldWith(() => true);

    const options = buildLocationOptions({
      roomId: ROOM_A1,
      state,
      bundle,
      world,
    });

    for (const option of options) {
      expect(['open', 'shut']).toContain(option.state);
      expect(['🔓', '🔒']).toContain(option.emoji);
    }
  });

  it('E-GLO-20: cross-area exit name is the destination area authored name', async () => {
    const buildLocationOptions = await loadBuilder();
    const bundle = makeLocationBundle();
    const options = buildLocationOptions({
      roomId: ROOM_A1,
      state: makeState(),
      bundle,
      world: worldWith(() => true),
    });

    const south = options.find((option) => option.direction === 'south');
    expect(south?.name).toBe('Network Hub');
  });

  it('E-GLO-21/22: same-area exit name is the destination room title (resolved via areaPairForRoom relation)', async () => {
    const buildLocationOptions = await loadBuilder();
    const bundle = makeLocationBundle();
    const options = buildLocationOptions({
      roomId: ROOM_A1,
      state: makeState(),
      bundle,
      world: worldWith(() => true),
    });

    const north = options.find((option) => option.direction === 'north');
    expect(north?.name).toBe('Side Room');
  });

  it('E-GLO-23: destination name keeps its authored article', async () => {
    const buildLocationOptions = await loadBuilder();
    // Cross-area destination area name carries an article.
    const base = makeLocationBundle();
    const bundle = {
      ...base,
      areas: catalogueOf([
        {
          id: AREA_A,
          worldId: WORLD_ID,
          name: 'Binary Hall',
          roomIds: [ROOM_A1],
          startRoomId: ROOM_A1,
          lives: 3,
        },
        {
          id: AREA_B,
          worldId: WORLD_ID,
          name: 'The Assistance Ward',
          roomIds: [ROOM_B1],
          startRoomId: ROOM_B1,
          lives: 3,
        },
      ]),
      rooms: catalogueOf([
        {
          id: ROOM_A1,
          title: 'Hall',
          description: 'Hall.',
          exits: [
            {
              direction: 'south' as const,
              targetRoomId: ROOM_B1,
              preconditions: [],
            },
          ],
          entryEffects: [],
          score: 0,
        },
        {
          id: ROOM_B1,
          title: 'Intake',
          description: 'Intake.',
          exits: [],
          entryEffects: [],
          score: 0,
        },
      ]),
    };

    const options = buildLocationOptions({
      roomId: ROOM_A1,
      state: makeState(),
      bundle,
      world: worldWith(() => true),
    });

    expect(options[0]?.name).toBe('The Assistance Ward');
  });

  it('E-GLO-30/31: locations sort by display order north,east,south,west,up,down,in,out', async () => {
    const buildLocationOptions = await loadBuilder();
    const base = makeBundle();
    const bundle = {
      ...base,
      areas: catalogueOf([
        {
          id: AREA_A,
          worldId: WORLD_ID,
          name: 'Area A',
          roomIds: [ROOM_A1, ROOM_A2],
          startRoomId: ROOM_A1,
          lives: 3,
        },
      ]),
      rooms: catalogueOf([
        {
          id: ROOM_A1,
          title: 'Hub',
          description: 'Hub.',
          exits: [
            {
              direction: 'out' as const,
              targetRoomId: ROOM_A2,
              preconditions: [],
            },
            {
              direction: 'west' as const,
              targetRoomId: ROOM_A2,
              preconditions: [],
            },
            {
              direction: 'in' as const,
              targetRoomId: ROOM_A2,
              preconditions: [],
            },
            {
              direction: 'north' as const,
              targetRoomId: ROOM_A2,
              preconditions: [],
            },
            {
              direction: 'down' as const,
              targetRoomId: ROOM_A2,
              preconditions: [],
            },
            {
              direction: 'south' as const,
              targetRoomId: ROOM_A2,
              preconditions: [],
            },
            {
              direction: 'up' as const,
              targetRoomId: ROOM_A2,
              preconditions: [],
            },
            {
              direction: 'east' as const,
              targetRoomId: ROOM_A2,
              preconditions: [],
            },
          ],
          entryEffects: [],
          score: 0,
        },
        {
          id: ROOM_A2,
          title: 'Other',
          description: 'Other.',
          exits: [],
          entryEffects: [],
          score: 0,
        },
      ]),
    };

    const options = buildLocationOptions({
      roomId: ROOM_A1,
      state: makeState(),
      bundle,
      world: worldWith(() => true),
    });

    expect(options.map((option) => option.direction)).toEqual([
      'north',
      'east',
      'south',
      'west',
      'up',
      'down',
      'in',
      'out',
    ]);
  });

  it('E-GLO-33: note is the stateText value for the resolved state', async () => {
    const buildLocationOptions = await loadBuilder();
    const bundle = makeLocationBundle();
    const options = buildLocationOptions({
      roomId: ROOM_A1,
      state: makeState({ 'east-open': true }),
      bundle,
      world: worldWith(() => true),
    });

    const east = options.find((option) => option.direction === 'east');
    expect(east?.note).toBe('The ward corridor');
  });

  it('E-GLO-34/35: missing or non-matching stateText leaves note absent', async () => {
    const buildLocationOptions = await loadBuilder();
    const base = makeBundle();
    const bundle = {
      ...base,
      areas: catalogueOf([
        {
          id: AREA_A,
          worldId: WORLD_ID,
          name: 'Area A',
          roomIds: [ROOM_A1, ROOM_A2],
          startRoomId: ROOM_A1,
          lives: 3,
        },
      ]),
      rooms: catalogueOf([
        {
          id: ROOM_A1,
          title: 'Hub',
          description: 'Hub.',
          exits: [
            {
              direction: 'north' as const,
              targetRoomId: ROOM_A2,
              preconditions: [],
            }, // no stateText
            {
              direction: 'south' as const,
              targetRoomId: ROOM_A2,
              preconditions: [{ kind: 'flag-set' as const, flag: 'open' }],
              stateText: { open: 'Only when open' }, // shut has no key
            },
          ],
          entryEffects: [],
          score: 0,
        },
        {
          id: ROOM_A2,
          title: 'Other',
          description: 'Other.',
          exits: [],
          entryEffects: [],
          score: 0,
        },
      ]),
    };

    const options = buildLocationOptions({
      roomId: ROOM_A1,
      state: makeState(),
      bundle,
      world: worldWith((direction) => direction === 'north'),
    });
    const byDirection = new Map(
      options.map((option) => [option.direction, option]),
    );

    expect(byDirection.get('north')?.note).toBeUndefined();
    expect(byDirection.get('south')?.state).toBe('shut');
    expect(byDirection.get('south')?.note).toBeUndefined();
  });

  it('E-GLO-36: the destination name is the raw name (never styled)', async () => {
    const buildLocationOptions = await loadBuilder();
    const bundle = makeLocationBundle();
    const options = buildLocationOptions({
      roomId: ROOM_A1,
      state: makeState(),
      bundle,
      world: worldWith(() => true),
    });

    for (const option of options) {
      expect(option.name).not.toMatch(/^\*\*/);
      expect(option.name).not.toMatch(/^\*/);
      expect(option.name).not.toMatch(/^_/);
    }
  });

  it('C-GLO-06: location builder uses the same World.canTraverse predicate as traversal', async () => {
    const buildLocationOptions = await loadBuilder();
    const bundle = makeLocationBundle();
    const traversedDirections: string[] = [];
    const world: World = {
      getRoom: () => {},
      canTraverse(exit) {
        traversedDirections.push(exit.direction);
        return exit.direction === 'south';
      },
    };

    const options = buildLocationOptions({
      roomId: ROOM_A1,
      state: makeState(),
      bundle,
      world,
    });
    const byDirection = new Map(
      options.map((option) => [option.direction, option]),
    );

    // Builder asked canTraverse for each exit (single predicate owner).
    expect(traversedDirections).toHaveLength(3);
    expect(traversedDirections).toEqual(
      expect.arrayContaining(['east', 'north', 'south']),
    );
    expect(byDirection.get('south')?.state).toBe('open');
    expect(byDirection.get('east')?.state).toBe('shut');
    expect(byDirection.get('north')?.state).toBe('shut');
  });
});
