// NS-14/NS-15/GAP-NS-02: every tier keeps today's availability filters
// (docs/feature-plans/scoped-names-and-variants.md §3.3; user decision
// 2026-12-08). Items must be visible in the current room, actors must be seeded
// in state.npcs, and scenery must belong to the current room, whatever scope
// the alias names. Fixtures are in-memory literals only.
import { describe, expect, it } from 'vitest';
import type { NameCandidate } from '../../src/core/commands/NameMatching';
import {
  loadBuildNameIndex,
  loadCandidatesInTier,
  loadLocationTiers,
  loadResolveScopedName,
  roomScope,
  scopedAlias,
  scopingScene,
  worldScope,
  type ScopingScene,
} from '../fixtures/nameScoping';

const ROOM = 'room-scope';
const ROOM_NORTH = 'room-scope-north';
const AREA = 'area-stub';

async function resolveIn(
  scene: ScopingScene,
  phrase: string,
): Promise<string | undefined> {
  const [resolveScopedName, buildNameIndex] = await Promise.all([
    loadResolveScopedName(),
    loadBuildNameIndex(),
  ]);
  return resolveScopedName(phrase, buildNameIndex(scene.bundle), scene.state);
}

async function candidatesFor(
  scene: ScopingScene,
  tier: 'room' | 'area' | 'world',
): Promise<readonly NameCandidate[]> {
  const [candidatesInTier, buildNameIndex, locationTiers] = await Promise.all([
    loadCandidatesInTier(),
    loadBuildNameIndex(),
    loadLocationTiers(),
  ]);
  return candidatesInTier(
    buildNameIndex(scene.bundle),
    locationTiers(scene.bundle, scene.state.player.position.roomId),
    tier,
    scene.state,
  );
}

function idsOf(candidates: readonly NameCandidate[]): readonly string[] {
  return candidates.map((candidate) => candidate.id);
}

describe('NS-14: the world tier keeps both availability filters', () => {
  it('NS-14: a world-scoped item not visible in the room is not a world-tier candidate', async () => {
    const hidden = scopingScene({
      roomId: ROOM,
      rooms: [{ id: ROOM }],
      items: [
        {
          id: 'item-orb',
          aliases: [scopedAlias('orb', worldScope())],
        },
      ],
      roomInventory: [],
    });
    expect(await resolveIn(hidden, 'orb')).toBeUndefined();
    expect(idsOf(await candidatesFor(hidden, 'world'))).not.toContain(
      'item-orb',
    );

    const visible = scopingScene({
      roomId: ROOM,
      rooms: [{ id: ROOM }],
      items: [
        {
          id: 'item-orb',
          aliases: [scopedAlias('orb', worldScope())],
        },
      ],
      roomInventory: ['item-orb'],
    });
    expect(await resolveIn(visible, 'orb')).toBe('item-orb');
    expect(idsOf(await candidatesFor(visible, 'world'))).toContain('item-orb');
  });

  it('NS-14: a world-scoped actor not seeded in state.npcs is not a world-tier candidate', async () => {
    const unseeded = scopingScene({
      roomId: ROOM,
      rooms: [{ id: ROOM }],
      actors: [{ id: 'npc-guide', aliases: [scopedAlias('guide')] }],
      seededActorIds: [],
    });
    expect(await resolveIn(unseeded, 'guide')).toBeUndefined();
    expect(idsOf(await candidatesFor(unseeded, 'world'))).not.toContain(
      'npc-guide',
    );

    const seeded = scopingScene({
      roomId: ROOM,
      rooms: [{ id: ROOM }],
      actors: [{ id: 'npc-guide', aliases: [scopedAlias('guide')] }],
    });
    expect(await resolveIn(seeded, 'guide')).toBe('npc-guide');
    expect(idsOf(await candidatesFor(seeded, 'world'))).toContain('npc-guide');
  });
});

describe('GAP-NS-02: a scoped name never resolves to an unreachable entity', () => {
  it('GAP-NS-02: a room-scoped item is filtered by visibility like any other tier', async () => {
    const hidden = scopingScene({
      roomId: ROOM,
      rooms: [{ id: ROOM }],
      items: [
        { id: 'item-lamp', aliases: [scopedAlias('lamp', roomScope(ROOM))] },
      ],
      roomInventory: [],
    });
    expect(await resolveIn(hidden, 'lamp')).toBeUndefined();
    expect(idsOf(await candidatesFor(hidden, 'room'))).not.toContain(
      'item-lamp',
    );

    const visible = scopingScene({
      roomId: ROOM,
      rooms: [{ id: ROOM }],
      items: [
        { id: 'item-lamp', aliases: [scopedAlias('lamp', roomScope(ROOM))] },
      ],
    });
    expect(await resolveIn(visible, 'lamp')).toBe('item-lamp');
  });

  it('GAP-NS-02: an area-scoped item is filtered by visibility like any other tier', async () => {
    const hidden = scopingScene({
      roomId: ROOM,
      rooms: [{ id: ROOM }],
      items: [
        {
          id: 'item-lamp',
          aliases: [scopedAlias('lamp', { kind: 'area' })],
          areaId: AREA,
        },
      ],
      roomInventory: [],
    });
    expect(await resolveIn(hidden, 'lamp')).toBeUndefined();

    const visible = scopingScene({
      roomId: ROOM,
      rooms: [{ id: ROOM }],
      items: [
        {
          id: 'item-lamp',
          aliases: [scopedAlias('lamp', { kind: 'area' })],
          areaId: AREA,
        },
      ],
    });
    expect(await resolveIn(visible, 'lamp')).toBe('item-lamp');

    const wrongArea = scopingScene({
      roomId: ROOM,
      rooms: [{ id: ROOM }],
      areas: [{ id: 'area-other', roomIds: [ROOM] }],
      items: [
        {
          id: 'item-lamp',
          aliases: [scopedAlias('lamp', { kind: 'area' })],
          areaId: AREA,
        },
      ],
    });
    expect(
      await resolveIn(wrongArea, 'lamp'),
      'area scope is the declaring area, not wherever the player stands',
    ).toBeUndefined();
  });

  it('GAP-NS-02: scenery scoped to this room but declared in another room is not a candidate', async () => {
    const scene = scopingScene({
      roomId: ROOM,
      rooms: [
        { id: ROOM },
        {
          id: ROOM_NORTH,
          scenery: [
            {
              id: 'scenery-rail',
              aliases: [scopedAlias('rail', roomScope(ROOM))],
            },
          ],
        },
      ],
    });

    expect(await resolveIn(scene, 'rail')).toBeUndefined();
    expect(idsOf(await candidatesFor(scene, 'room'))).not.toContain(
      'scenery-rail',
    );
  });
});

describe('NS-15: scenery without an explicit scope lands in its room tier', () => {
  it('NS-15: a room-scoped scenery alias is a room-tier candidate of its owning room', async () => {
    const scene = scopingScene({
      roomId: ROOM,
      rooms: [
        {
          id: ROOM,
          scenery: [
            {
              id: 'scenery-rail',
              aliases: [scopedAlias('rail', roomScope(ROOM))],
            },
          ],
        },
      ],
      // A world-scope object with the same name would beat scenery exact-full
      // if the scenery were also resolved in the world tier.
      items: [
        { id: 'item-rail', aliases: [scopedAlias('rail', worldScope())] },
      ],
    });

    expect(await resolveIn(scene, 'rail')).toBe('scenery-rail');
    expect(idsOf(await candidatesFor(scene, 'room'))).toContain('scenery-rail');
    expect(idsOf(await candidatesFor(scene, 'world'))).not.toContain(
      'scenery-rail',
    );
  });
});
