// Persistence coverage for conditional text (feature-32 S5a; branch-matrix
// CT-PERSIST-01…03). Canonical contracts: docs/feature-plans/conditional-text.md
// §Selection (selection is pure and read-time, no new field is persisted) and
// §Verification (Persistence bullet); docs/developer/storage-schema.md §3
// (persisted DTO shape, score derived not stored); docs/developer/
// application-and-ui.md §3.3 loading and §4 Game façade. The mechanism is
// already live (S1/S3/S4), so these are verification pins over existing
// behaviour, driven through the real Game/SaveManager surface: a state is
// saved by Game.save via readSave, restored by the typed `load` meta action
// (SaveManager.load -> restore -> initialBatch), then read back through
// `look` and `examine`. No DTO is hand-crafted to reach the restore. Room
// copy comes from tests/fixtures/conditionalRooms.ts (S3) and item copy from
// tests/fixtures/conditionalItems.ts (S4), merged into one bundle so both
// paths are read after the same restore.
import { describe, expect, it } from 'vitest';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { GameState } from '../../src/core/GameState';
import { authoredGame, messageTexts, readSave } from '../fixtures/authored';
import { block, ctItem, litVariant } from '../fixtures/conditionalItems';
import {
  LIT_FLAG,
  SAME_ID,
  ctBundle as ctRoomBundle,
  ctState as ctRoomState,
  lookMessageOf,
  roomEnteredOf,
} from '../fixtures/conditionalRooms';
import { catalogueOf, makeEnvelope } from '../fixtures/persistence';

const PERSIST_ITEM_ID = 'item-ct-persist-lamp';
const ROOM_VARIANT = 'Same room, lamp lit.';
const ROOM_DEFAULT = 'Same room, lamp dark.';
const ITEM_VARIANT = 'The ct lamp burns brightly.';
const ITEM_DEFAULT = 'The ct lamp is dark.';

// The S3 room bundle (Same Room description is a flag-keyed block), with its
// items replaced by one S4 conditional item standing in that room.
function persistBundle(): ContentBundle {
  const lamp = ctItem({
    id: PERSIST_ITEM_ID,
    name: 'ct lamp',
    aliases: ['ct lamp'],
    portable: true,
    description: block(ITEM_DEFAULT, [litVariant(ITEM_VARIANT)]),
    initialRoom: SAME_ID,
  });
  return { ...ctRoomBundle(), items: catalogueOf([lamp]) };
}

function persistState(flags: Readonly<Record<string, boolean>>): GameState {
  return ctRoomState({
    roomId: SAME_ID,
    flags,
    roomInventory: { [SAME_ID]: [PERSIST_ITEM_ID] },
    // The room bundle carries no quizzes, so a state that is to survive
    // SaveManager.load validation records no quiz attempts.
    quizAttempts: {},
  });
}

// Every record key at any depth of a parsed DTO, so a persisted variant
// structure or selected prose field cannot hide inside a nested record.
function allKeys(value: unknown): readonly string[] {
  if (Array.isArray(value)) return value.flatMap((entry) => allKeys(entry));
  if (typeof value === 'object' && value !== null) {
    return Object.entries(value).flatMap(([key, entry]) => [
      key,
      ...allKeys(entry),
    ]);
  }
  return [];
}

describe('conditional text persistence (feature-32 S5a)', () => {
  it('CT-PERSIST-01: a flag set at save selects the variant after restore, for room look and item examine', () => {
    const { game, storage } = authoredGame({
      bundle: persistBundle(),
      state: persistState({ [LIT_FLAG]: true }),
    });

    // Real save path: Game.save -> SaveManager.save -> in-memory storage.
    const saved = readSave(game, storage).dto;
    expect(saved.state.flags[LIT_FLAG]).toBe(true);

    // Real restore path: typed load validates, restores and re-reads the
    // room summary from the restored state.
    const loaded = game.submit('load');
    expect(messageTexts(loaded)).toContain('Game loaded.');
    expect(roomEnteredOf(loaded).description).toBe(ROOM_VARIANT);

    const looked = lookMessageOf(game.submit('look'));
    expect(looked.lines?.at(2)).toBe(ROOM_VARIANT);
    expect(looked.lines).not.toContain(ROOM_DEFAULT);

    const examined = messageTexts(game.submit('examine ct lamp'));
    expect(examined).toContain(ITEM_VARIANT);
    expect(examined).not.toContain(ITEM_DEFAULT);
  });

  it('CT-PERSIST-02: a flag unset at save reads the base default text after restore', () => {
    const { game, storage } = authoredGame({
      bundle: persistBundle(),
      state: persistState({}),
    });

    const saved = readSave(game, storage).dto;
    expect(saved.state.flags[LIT_FLAG]).toBeUndefined();

    const loaded = game.submit('load');
    expect(messageTexts(loaded)).toContain('Game loaded.');
    expect(roomEnteredOf(loaded).description).toBe(ROOM_DEFAULT);

    const looked = lookMessageOf(game.submit('look'));
    expect(looked.lines?.at(2)).toBe(ROOM_DEFAULT);
    expect(looked.lines).not.toContain(ROOM_VARIANT);

    const examined = messageTexts(game.submit('examine ct lamp'));
    expect(examined).toContain(ITEM_DEFAULT);
    expect(examined).not.toContain(ITEM_VARIANT);
  });

  it('CT-PERSIST-03: the DTO saved after selecting a variant carries canonical state only, with no selected prose or variant structure', () => {
    const { game, storage } = authoredGame({
      bundle: persistBundle(),
      state: persistState({ [LIT_FLAG]: true }),
    });

    // Select both variants at read time before saving: look resolves the
    // room block and examine resolves the item description.
    expect(lookMessageOf(game.submit('look')).lines?.at(2)).toBe(ROOM_VARIANT);
    expect(messageTexts(game.submit('examine ct lamp'))).toContain(
      ITEM_VARIANT,
    );

    // Inspect the DTO the real save path produced, via readSave.
    const { dto } = readSave(game, storage);
    expect(Object.keys(dto).toSorted((a, b) => a.localeCompare(b))).toEqual(
      Object.keys(makeEnvelope()).toSorted((a, b) => a.localeCompare(b)),
    );
    expect(dto.version).toBe(1);
    expect(
      Object.keys(dto.state).toSorted((a, b) => a.localeCompare(b)),
    ).toEqual([
      'counters',
      'flags',
      'hazards',
      'hints',
      'npcs',
      'player',
      'progress',
      'puzzles',
      'quiz',
      'quizAttempts',
      'rngSeed',
      'rooms',
      'schedule',
      'status',
      'turn',
    ]);
    // storage-schema.md §3.1: score is derived at restore, never stored.
    expect('score' in dto.state).toBe(false);
    expect(dto.state.flags).toEqual({ [LIT_FLAG]: true });

    const keys = allKeys(dto);
    for (const proseKey of ['variants', 'when', 'default', 'text', 'score']) {
      expect(keys, `DTO must carry no '${proseKey}' key`).not.toContain(
        proseKey,
      );
    }
    const serialized = JSON.stringify(dto);
    for (const prose of [
      ROOM_VARIANT,
      ROOM_DEFAULT,
      ITEM_VARIANT,
      ITEM_DEFAULT,
    ]) {
      expect(serialized, `DTO must persist no prose: ${prose}`).not.toContain(
        prose,
      );
    }
  });
});
