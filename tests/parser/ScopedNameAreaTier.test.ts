// NAME-SCOPE-06 regression: scenery owners carry their declaring area, so an
// area-scoped scenery alias resolves in the area tier (plan §3.1, §3.3).
// GAP-NS-02 keeps scenery candidates in the owning room, so the player stands
// in that room and only the position area decides the tier. In-memory
// fixtures only: no authored YAML, storage, clock or randomness.
import { describe, expect, it } from 'vitest';
import {
  areaScope,
  loadBuildNameIndex,
  loadResolveScopedName,
  scopedAlias,
  scopingScene,
  type ScopingScene,
} from '../fixtures/nameScoping';

const ROOM = 'room-scope';
const AREA = 'area-stub';
const ELSEWHERE = 'area-elsewhere';
const SCENERY = 'scenery-brass-rail';

function railScene(): ScopingScene {
  return scopingScene({
    roomId: ROOM,
    rooms: [
      {
        id: ROOM,
        scenery: [
          {
            id: SCENERY,
            aliases: [scopedAlias('brass rail', areaScope())],
          },
        ],
      },
    ],
  });
}

async function resolveBrassRail(
  scene: ScopingScene,
): Promise<string | undefined> {
  const [resolveScopedName, buildNameIndex] = await Promise.all([
    loadResolveScopedName(),
    loadBuildNameIndex(),
  ]);
  return resolveScopedName(
    'brass rail',
    buildNameIndex(scene.bundle),
    scene.state,
  );
}

describe('NAME-SCOPE-06: area-scoped scenery aliases', () => {
  it('NAME-SCOPE-06: an area-scoped scenery alias resolves in its area and not in another area', async () => {
    const scene = railScene();
    expect(scene.state.player.position.areaId).toBe(AREA);

    expect(await resolveBrassRail(scene)).toBe(SCENERY);

    const elsewhere: ScopingScene = {
      bundle: scene.bundle,
      state: {
        ...scene.state,
        player: {
          ...scene.state.player,
          position: { ...scene.state.player.position, areaId: ELSEWHERE },
        },
      },
    };
    expect(await resolveBrassRail(elsewhere)).toBeUndefined();
  });
});
