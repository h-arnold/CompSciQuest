// NS-01..NS-06, NS-16, NAME-SCOPE-03/04/06: the tiered resolver over the
// unchanged eight-phase matcher (docs/feature-plans/scoped-names-and-variants.md
// §3.2-§3.3). Every planned function is loaded through the named seams in
// tests/fixtures/seams.ts, and every bundle is an in-memory literal: no
// authored YAML, browser storage, wall clock, Math.random or network is read.
import { describe, expect, it } from 'vitest';
import { areaPairForRoom } from '../../src/core/AreaProgress';
import { createNameResolver } from '../../src/core/commands/NameResolver';
import {
  ROOMS_PATH,
  loadAdapt,
  parsedCard,
  parsedSet,
} from '../fixtures/contentToolchain';
import {
  areaScope,
  loadBuildNameIndex,
  loadLocationTiers,
  loadResolveScopedName,
  roomScope,
  scopedAlias,
  scopingScene,
  worldScope,
  type ActorFixture,
  type ItemFixture,
  type SceneryFixture,
  type ScopingScene,
} from '../fixtures/nameScoping';

const ROOM = 'room-scope';
const ROOM_NORTH = 'room-scope-north';
const AREA = 'area-stub';
const WORLD = 'world-stub';

function named(
  id: string,
  name: string,
  scope = roomScope(ROOM),
  areaId?: string,
): { id: string; aliases: ReturnType<typeof scopedAlias>[]; areaId?: string } {
  return {
    id,
    aliases: [scopedAlias(name, scope)],
    ...(areaId !== undefined && { areaId }),
  };
}

async function scopedResolver(): Promise<{
  resolve: (phrase: string, scene: ScopingScene) => string | undefined;
}> {
  const [resolveScopedName, buildNameIndex] = await Promise.all([
    loadResolveScopedName(),
    loadBuildNameIndex(),
  ]);
  return {
    resolve: (phrase, scene) =>
      resolveScopedName(phrase, buildNameIndex(scene.bundle), scene.state),
  };
}

describe('NS-01/NS-04: tier precedence and fall-through (plan §3.3)', () => {
  it('NS-01: the room tier wins over area and world when all three have a candidate', async () => {
    const { resolve } = await scopedResolver();
    const scene = scopingScene({
      roomId: ROOM,
      rooms: [{ id: ROOM }],
      items: [
        named('item-room', 'token', roomScope(ROOM)),
        named('item-area', 'token', areaScope(), AREA),
        named('item-world', 'token', worldScope()),
      ],
    });

    expect(resolve('token', scene)).toBe('item-room');
  });

  it('NS-01: the area tier wins over world when the room tier is empty', async () => {
    const { resolve } = await scopedResolver();
    const scene = scopingScene({
      roomId: ROOM,
      rooms: [{ id: ROOM }],
      items: [
        named('item-area', 'token', areaScope(), AREA),
        named('item-world', 'token', worldScope()),
      ],
    });

    expect(resolve('token', scene)).toBe('item-area');
  });

  it('NS-01: the world tier answers when room and area are empty', async () => {
    const { resolve } = await scopedResolver();
    const scene = scopingScene({
      roomId: ROOM,
      rooms: [{ id: ROOM }],
      items: [named('item-world', 'token', worldScope())],
    });

    expect(resolve('token', scene)).toBe('item-world');
  });

  it('NS-04: an empty room tier falls through to the area tier, then to world', async () => {
    const { resolve } = await scopedResolver();
    const withArea = scopingScene({
      roomId: ROOM,
      rooms: [{ id: ROOM }],
      items: [
        named('item-area', 'beacon', areaScope(), AREA),
        named('item-world', 'beacon', worldScope()),
      ],
    });
    expect(resolve('beacon', withArea)).toBe('item-area');

    const worldOnly = scopingScene({
      roomId: ROOM,
      rooms: [{ id: ROOM }],
      items: [named('item-world', 'beacon', worldScope())],
    });
    expect(resolve('beacon', worldOnly)).toBe('item-world');
  });

  it('NS-01: the area tier comes from player.position, not the room-to-area mapping', async () => {
    const { resolve } = await scopedResolver();
    const scene = scopingScene({
      roomId: ROOM,
      rooms: [{ id: ROOM }],
      areas: [{ id: 'area-mapped', roomIds: [ROOM] }],
      items: [named('item-area', 'beacon', areaScope(), 'area-position')],
    });
    const state = {
      ...scene.state,
      player: {
        ...scene.state.player,
        position: { ...scene.state.player.position, areaId: 'area-position' },
      },
    };

    // The room is mapped to area-mapped, so a tier built from the room
    // mapping would look in the wrong area and miss the area-scoped alias.
    expect(areaPairForRoom(scene.bundle, ROOM)?.areaId).toBe('area-mapped');
    expect(resolve('beacon', scene)).toBeUndefined();
    expect(resolve('beacon', { bundle: scene.bundle, state })).toBe(
      'item-area',
    );
  });
});

describe('NS-03/NS-05/NAME-SCOPE-03: ambiguity and shadowing inside tiers', () => {
  it('NS-03: two candidates sharing the strongest phase resolve nothing, even with a weaker third', async () => {
    const { resolve } = await scopedResolver();
    const scene = scopingScene({
      roomId: ROOM,
      rooms: [{ id: ROOM }],
      items: [
        named('item-card-a', 'key'),
        named('item-card-b', 'key'),
        named('item-brass-key', 'brass key'),
      ],
    });

    expect(resolve('key', scene)).toBeUndefined();
  });

  it('NAME-SCOPE-03: an ambiguous room tier never falls back to a global match', async () => {
    const { resolve } = await scopedResolver();
    const scene = scopingScene({
      roomId: ROOM,
      rooms: [{ id: ROOM }],
      items: [
        named('item-room-a', 'key', roomScope(ROOM)),
        named('item-room-b', 'key', roomScope(ROOM)),
        named('item-world', 'key', worldScope()),
      ],
    });

    expect(resolve('key', scene)).toBeUndefined();
  });

  it('NS-05: a room winner is returned even when the world tier matches more strongly', async () => {
    const { resolve } = await scopedResolver();
    const scene = scopingScene({
      roomId: ROOM,
      rooms: [{ id: ROOM }],
      items: [
        // Room tier: exact head for 'key'.
        named('item-brass-key', 'brass key', roomScope(ROOM)),
        // World tier: exact full for 'key', a stronger phase if tiers merged.
        named('item-key', 'key', worldScope()),
      ],
    });

    expect(resolve('key', scene)).toBe('item-brass-key');
  });
});

describe('NAME-SCOPE-06: room beats area beats world in one resolution', () => {
  it('NAME-SCOPE-06: area scope wins over world and loses to room scope', async () => {
    const { resolve } = await scopedResolver();
    const items = [
      named('item-room', 'beacon', roomScope(ROOM)),
      named('item-area', 'beacon', areaScope(), AREA),
      named('item-world', 'beacon', worldScope()),
    ];
    const all = scopingScene({ roomId: ROOM, rooms: [{ id: ROOM }], items });
    expect(all.state.player.position.areaId).toBe(AREA);
    expect(resolve('beacon', all)).toBe('item-room');

    const noRoom = scopingScene({
      roomId: ROOM,
      rooms: [{ id: ROOM }],
      items: items.filter((entry) => entry.id !== 'item-room'),
    });
    expect(resolve('beacon', noRoom)).toBe('item-area');
  });
});

describe('NAME-SCOPE-04: the global surface is unchanged', () => {
  it('NAME-SCOPE-04: a phrase with no local match resolves the same global owner as before', async () => {
    const { resolve } = await scopedResolver();
    const scene = scopingScene({
      roomId: ROOM,
      rooms: [{ id: ROOM }],
      actors: [named('npc-guide', 'guide', worldScope())],
    });

    const before = createNameResolver().resolve(
      'guide',
      scene.state,
      scene.bundle,
    );
    expect(before).toBe('npc-guide');
    expect(resolve('guide', scene)).toBe(before);
  });
});

describe('NS-02: the eight phases apply unchanged inside one tier', () => {
  interface TierEntry {
    readonly kind: 'item' | 'actor' | 'scenery';
    readonly id: string;
    readonly names: readonly string[];
  }

  interface PhaseCase {
    readonly label: string;
    readonly phrase: string;
    readonly entries: readonly TierEntry[];
    readonly expected: string;
  }

  const cases: readonly PhaseCase[] = [
    {
      label: 'object exact-full beats scenery exact-full',
      phrase: 'frame',
      entries: [
        { kind: 'item', id: 'item-frame', names: ['frame'] },
        { kind: 'scenery', id: 'scenery-frame', names: ['frame'] },
      ],
      expected: 'item-frame',
    },
    {
      label: 'scenery exact-full beats scenery exact-head',
      phrase: 'frame',
      entries: [
        { kind: 'scenery', id: 'scenery-frame', names: ['frame'] },
        { kind: 'scenery', id: 'scenery-sample-frame', names: ['plate frame'] },
      ],
      expected: 'scenery-frame',
    },
    {
      label: 'scenery exact-head beats object exact-head',
      phrase: 'frame',
      entries: [
        { kind: 'scenery', id: 'scenery-sample-frame', names: ['plate frame'] },
        { kind: 'item', id: 'item-exit-frame', names: ['exit frame'] },
      ],
      expected: 'scenery-sample-frame',
    },
    {
      label: 'object exact-head beats object plural-full',
      phrase: 'key',
      entries: [
        { kind: 'item', id: 'item-keys', names: ['keys'] },
        { kind: 'item', id: 'item-brass-key', names: ['brass key'] },
      ],
      expected: 'item-brass-key',
    },
    {
      label: 'object plural-full beats scenery plural-full',
      phrase: 'cards',
      entries: [
        { kind: 'scenery', id: 'scenery-card', names: ['card'] },
        { kind: 'actor', id: 'npc-card', names: ['card'] },
      ],
      expected: 'npc-card',
    },
    {
      label: 'scenery plural-full beats scenery plural-head',
      phrase: 'cards',
      entries: [
        { kind: 'scenery', id: 'scenery-card', names: ['card'] },
        {
          kind: 'scenery',
          id: 'scenery-sample-card',
          names: ['shade card'],
        },
      ],
      expected: 'scenery-card',
    },
    {
      label: 'scenery plural-head beats object plural-head',
      phrase: 'cards',
      entries: [
        {
          kind: 'scenery',
          id: 'scenery-sample-card',
          names: ['shade card'],
        },
        { kind: 'item', id: 'item-step-card', names: ['step card'] },
      ],
      expected: 'scenery-sample-card',
    },
  ];

  function phaseScene(entries: readonly TierEntry[]): ScopingScene {
    const items: ItemFixture[] = [];
    const actors: ActorFixture[] = [];
    const scenery: SceneryFixture[] = [];
    for (const entry of entries) {
      if (entry.kind === 'item') {
        items.push({
          id: entry.id,
          aliases: entry.names.map((name) =>
            scopedAlias(name, roomScope(ROOM)),
          ),
        });
      } else if (entry.kind === 'actor') {
        actors.push({
          id: entry.id,
          aliases: entry.names.map((name) =>
            scopedAlias(name, roomScope(ROOM)),
          ),
        });
      } else {
        scenery.push({
          id: entry.id,
          aliases: entry.names.map((name) =>
            scopedAlias(name, roomScope(ROOM)),
          ),
        });
      }
    }
    // One neutral owner of each kind keeps every case's tier populated with
    // an item, an actor and scenery, so a phase pair is never decided in a
    // tier that lacks one of the three kinds.
    items.push({
      id: 'item-bystander',
      aliases: [scopedAlias('bystander', roomScope(ROOM))],
    });
    actors.push({
      id: 'npc-bystander',
      aliases: [scopedAlias('bystander', roomScope(ROOM))],
    });
    scenery.push({
      id: 'scenery-bystander',
      aliases: [scopedAlias('bystander', roomScope(ROOM))],
    });
    return scopingScene({
      roomId: ROOM,
      rooms: [{ id: ROOM, scenery }],
      items,
      actors,
    });
  }

  it.each(cases)('NS-02: $label', async ({ phrase, entries, expected }) => {
    const { resolve } = await scopedResolver();

    expect(resolve(phrase, phaseScene(entries))).toBe(expected);
  });
});

describe('NS-16: one room-to-area mapping', () => {
  it('NS-16: locationTiers composes areaPairForRoom for a declared room', async () => {
    const locationTiers = await loadLocationTiers();
    const { bundle } = scopingScene({
      roomId: ROOM,
      rooms: [{ id: ROOM }, { id: ROOM_NORTH }],
      areas: [
        { id: AREA, roomIds: [ROOM] },
        { id: 'area-other', roomIds: [ROOM_NORTH] },
      ],
    });

    const pair = areaPairForRoom(bundle, ROOM);
    expect(pair).toEqual({ worldId: WORLD, areaId: AREA });
    const tiers = locationTiers(bundle, ROOM);
    expect(tiers.roomId).toBe(ROOM);
    expect({ worldId: tiers.worldId, areaId: tiers.areaId }).toEqual(pair);

    const northPair = areaPairForRoom(bundle, ROOM_NORTH);
    expect(northPair).toEqual({ worldId: WORLD, areaId: 'area-other' });
    const northTiers = locationTiers(bundle, ROOM_NORTH);
    expect(northTiers.roomId).toBe(ROOM_NORTH);
    expect({ worldId: northTiers.worldId, areaId: northTiers.areaId }).toEqual(
      northPair,
    );
  });

  it('NS-16 GUARD: both SpecTopicCatalogue implementations keep their getByRoomId/getByAreaId contract', async () => {
    const { loadContent } = await import('../../src/content/index');
    const runtime = loadContent();
    const { bundleOf } = await loadAdapt();
    const authored = bundleOf(
      parsedSet(
        parsedCard(ROOMS_PATH, {
          kind: 'area',
          definition: {
            id: 'area-binary-hall',
            worldId: 'world-switchyard',
            name: 'Binary Hall',
            startRoomId: 'room-binary-hall',
            lives: 3,
          },
          worlds: [
            {
              id: 'world-switchyard',
              name: 'The Switchyard',
              areaIds: ['area-binary-hall'],
              startAreaId: 'area-binary-hall',
              lives: 3,
            },
          ],
          rooms: [
            {
              id: 'room-binary-hall',
              title: 'Binary Hall',
              description: 'A hall of type bins.',
              exits: [],
              score: 0,
            },
          ],
          topics: [
            {
              id: 'data-types',
              title: 'Data types',
              specReference: '§1.2.1',
              codeLocation: '',
              status: 'covered',
              evidence: 'The binary hall teaches types.',
              roomIds: ['room-binary-hall'],
              maxScore: 2,
            },
            {
              id: 'number-conversion',
              title: 'Number conversion',
              specReference: '§1.2.2',
              codeLocation: '',
              status: 'covered',
              evidence: 'Taught elsewhere.',
              roomIds: ['room-unvisited'],
              maxScore: 2,
            },
          ],
        }),
      ),
    );

    expect(
      authored.specTopics
        .getByRoomId('room-binary-hall')
        .map((topic) => topic.id),
      'getByRoomId keeps filtering by the topic roomIds',
    ).toEqual(['data-types']);
    expect(
      authored.specTopics
        .getByAreaId('world-switchyard', 'area-binary-hall')
        .map((topic) => topic.id),
      'getByAreaId keeps mapping the area through its roomIds',
    ).toEqual(['data-types']);
    expect(
      authored.specTopics.getByAreaId('world-other', 'area-binary-hall'),
      'a world mismatch still yields nothing',
    ).toEqual([]);

    // Both implementations keep the same derivation: the area result is the
    // union of its rooms' results, and every room result names that room.
    for (const [label, bundle] of [
      ['runtime', runtime],
      ['authoring', authored],
    ] as const) {
      for (const area of bundle.areas.all) {
        const byArea = bundle.specTopics.getByAreaId(area.worldId, area.id);
        const byRooms = area.roomIds.flatMap((roomId) =>
          bundle.specTopics.getByRoomId(roomId),
        );
        expect(
          new Set(byArea.map((topic) => topic.id)),
          `${label}: getByAreaId(${area.worldId}, ${area.id}) is the union of its rooms`,
        ).toEqual(new Set(byRooms.map((topic) => topic.id)));
        for (const roomId of area.roomIds) {
          for (const topic of bundle.specTopics.getByRoomId(roomId)) {
            expect(
              topic.roomIds,
              `${label}: getByRoomId(${roomId}) returns only topics that name the room`,
            ).toContain(roomId);
          }
        }
      }
    }
  });
});
