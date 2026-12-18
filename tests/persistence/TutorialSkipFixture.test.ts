// Fixture validation for tests/fixtures/saves/tutorial-complete.json: a save
// that skips the Assistance Ward tutorial (the non-assessed tutorial-mechanics
// topic). The fixture is produced by the game's own persistence code
// (createInitial, createFromDto, ensureProgressRow, SaveManager.buildDto); this
// test proves the committed JSON still matches that derivation, so content
// regeneration that changes IDs or initial placement turns this test red
// instead of failing silently. Placement and evidence follow
// docs/developer/testing.md.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createSaveManager } from '../../src/application/SaveManager';
import type { LoadResult, SaveDto } from '../../src/application/SaveDto';
import { loadContent } from '../../src/content/index';
import {
  areaPairForRoom,
  ensureProgressRow,
} from '../../src/core/AreaProgress';
import { createFromDto, createInitial } from '../../src/core/GameState';
import {
  asRuntime,
  FIXED_ISO,
  FixedClock,
  MemoryStorage,
} from '../fixtures/persistence';
import { instructionFields } from '../fixtures/instruction';

const HUB_ROOM_ID = 'room-network-hub';
// The single flag the ward completion sets (puzzle-calibrate-assistance
// onSolve) and the only precondition on the hub's east and north gates.
const WARD_FLAG = 'tutorial-complete';
const FIXTURE_URL = new URL(
  '../fixtures/saves/tutorial-complete.json',
  import.meta.url,
);
const FIXTURE_TEXT = readFileSync(FIXTURE_URL, 'utf8');
const FIXTURE = JSON.parse(FIXTURE_TEXT) as SaveDto;

function compareIds(a: string, b: string): number {
  if (a < b) {
    return -1;
  }
  if (a > b) {
    return 1;
  }
  return 0;
}

function expectOk(result: LoadResult): SaveDto {
  if (!result.ok) {
    throw new Error(
      `fixture rejected by SaveManager.validate: ${result.reason}`,
    );
  }
  return result.dto;
}

// The documented deltas on top of a fresh game, applied through game code only:
// position moves to the hub, the ward flag is set, and the hub area row is
// created by the same owner ScoreTracker.roomEntered uses on first entry.
function deriveSkipEnvelope(): SaveDto {
  const bundle = loadContent();
  const pair = areaPairForRoom(bundle, HUB_ROOM_ID);
  if (pair === undefined) {
    throw new Error(`no declared area contains ${HUB_ROOM_ID}`);
  }
  const freshDto = createInitial(bundle).toDto();
  const skipped = createFromDto({
    ...freshDto,
    player: {
      ...freshDto.player,
      position: {
        worldId: pair.worldId,
        areaId: pair.areaId,
        roomId: HUB_ROOM_ID,
      },
    },
    flags: { ...freshDto.flags, [WARD_FLAG]: true },
    progress: freshDto.progress.map((entry) => ({
      ...entry,
      visitedRooms: [...entry.visitedRooms],
      completedTopics: [...entry.completedTopics],
    })),
  });
  const row = ensureProgressRow(skipped, bundle, pair.worldId, pair.areaId);
  if (!row.visitedRooms.includes(HUB_ROOM_ID)) {
    row.visitedRooms.push(HUB_ROOM_ID);
  }
  const saveManager = createSaveManager({
    storage: new MemoryStorage(),
    clock: new FixedClock(),
    bundle,
  });
  return saveManager.buildDto(skipped.toDto());
}

describe('tutorial-complete save fixture', () => {
  it('is accepted by the Import button validation path', () => {
    const saveManager = createSaveManager({
      storage: new MemoryStorage(),
      clock: new FixedClock(),
      bundle: loadContent(),
    });
    // Game.importSave validates imported text with SaveManager.validate
    // (src/application/Game.ts) before restoring, so this is that contract.
    const dto = expectOk(saveManager.validate(FIXTURE_TEXT));
    expect(dto.version).toBe(1);
    expect(dto.savedAt).toBe(FIXED_ISO);
  });

  it('restores the skip state the hub gates need', () => {
    const saveManager = createSaveManager({
      storage: new MemoryStorage(),
      clock: new FixedClock(),
      bundle: loadContent(),
    });
    const dto = expectOk(saveManager.validate(FIXTURE_TEXT));
    const restored = asRuntime(saveManager.restore(dto));
    expect(restored.flags[WARD_FLAG]).toBe(true);
    expect(restored.player.position.roomId).toBe(HUB_ROOM_ID);
    expect(restored.player.position.areaId).toBe('area-network-hub');
    expect(restored.player.lives).toBe(3);
    expect(restored.player.inventory).toEqual([]);
    expect(restored.score).toBe(0);
    expect(restored.status).toBe('playing');
    expect(restored.counters).toEqual({});
  });

  it('round-trips through toDto and the SaveManager export path', () => {
    const saveManager = createSaveManager({
      storage: new MemoryStorage(),
      clock: new FixedClock(),
      bundle: loadContent(),
    });
    const dto = expectOk(saveManager.validate(FIXTURE_TEXT));
    const restored = asRuntime(saveManager.restore(dto));
    expect(saveManager.buildDto(restored.toDto())).toEqual({
      ...FIXTURE,
      ...instructionFields(),
    });
  });

  it('equals the state the game persistence code derives', () => {
    expect(deriveSkipEnvelope()).toEqual({
      ...FIXTURE,
      ...instructionFields(),
    });
  });

  it('keeps the full live shape the command resolver needs', () => {
    const bundle = loadContent();
    // A save with empty room or npc rows validates but leaves examine and ask
    // unresolved (NameResolver reads state.npcs and state.rooms inventories),
    // so the fixture carries createInitial's complete rows.
    const fixtureNpcIds = Object.keys(FIXTURE.state.npcs);
    fixtureNpcIds.sort(compareIds);
    const bundleActorIds = bundle.actors.all.map((actor) => actor.id);
    bundleActorIds.sort(compareIds);
    expect(fixtureNpcIds).toEqual(bundleActorIds);
    expect(Object.keys(FIXTURE.state.rooms)).toContain(HUB_ROOM_ID);
  });
});
