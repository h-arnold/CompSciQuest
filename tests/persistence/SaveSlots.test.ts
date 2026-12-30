// Red tests for slots-core matrix IDs S-01..S-19 and S-24..S-29.
// Canonical contracts: storage-schema.md §§2, 8..12 and architecture.md §6.4.
import { describe, expect, it } from 'vitest';
import {
  CURSOR_KEY,
  QUARANTINE_KEY,
  SAVE_KEY,
  slotKey,
} from '../../src/application/SaveManager';
import {
  FIXED_ISO,
  IMPORTED_ISO,
  FixedClock,
  MemoryStorage,
  SEED,
  envelopeText,
  makeBundle,
  makeEnvelope,
  makeStateDto,
} from '../fixtures/persistence';
import { instructionFields } from '../fixtures/instruction';
import {
  SequenceRandom,
  loadSlotsManager,
  slotDependencies,
  storedAutoEnvelope,
  storedManualEnvelope,
} from '../fixtures/slots';

// The slot prefixes are derived from the canonical slotKey() output
// (storage-schema.md §2) because SLOT_KEY_ROOT stays private to SaveManager;
// no key literal is repeated here. Slot numbers are single digits 1 to 5, so
// dropping the final digit of slotKey('auto', 1) leaves the auto bank prefix,
// and dropping 'auto:' from that leaves the shared slot root prefix.
const AUTO_SLOT_PREFIX = slotKey('auto', 1).slice(0, -1);
const SLOT_KEY_PREFIX = AUTO_SLOT_PREFIX.slice(0, -'auto:'.length);

const quarantineRecord = JSON.stringify({
  quarantinedAt: FIXED_ISO,
  reason: 'invalid-json',
  raw: '{ earlier boot failure',
});

function seededSlotStorage(invalidText: string): MemoryStorage {
  const initial: Record<string, string> = {
    [SAVE_KEY]: JSON.stringify(makeEnvelope()),
    [QUARANTINE_KEY]: quarantineRecord,
    [CURSOR_KEY]: '4',
  };
  for (let number = 1; number <= 5; number += 1) {
    initial[slotKey('manual', number)] = JSON.stringify(
      makeEnvelope(makeStateDto({ turn: number })),
    );
    initial[slotKey('auto', number)] = JSON.stringify(
      makeEnvelope(makeStateDto({ turn: number + 5 })),
    );
  }
  initial[slotKey('auto', 3)] = invalidText;
  return new MemoryStorage(initial);
}

describe('SaveManager slot contracts', () => {
  it('S-01: a fresh manual write stores the v1 envelope with the clock timestamp and the canonical envelope fields', async () => {
    const storage = new MemoryStorage();
    const manager = await loadSlotsManager(slotDependencies(storage));
    const state = makeStateDto();

    manager.saveSlot('manual', 1, state);

    expect(storedManualEnvelope(storage, 1)).toEqual(makeEnvelope(state));
  });

  it('S-02: overwriting an occupied manual slot replaces only that key', async () => {
    const existingSecond = JSON.stringify(
      makeEnvelope(makeStateDto({ turn: 2 })),
    );
    const storage = new MemoryStorage({
      [SAVE_KEY]: JSON.stringify(makeEnvelope()),
      [QUARANTINE_KEY]: quarantineRecord,
      [slotKey('manual', 1)]: '{ older envelope',
      [slotKey('manual', 2)]: existingSecond,
    });
    const before = storage.snapshot();
    const manager = await loadSlotsManager(slotDependencies(storage));
    const newer = makeStateDto({ turn: 9 });

    manager.saveSlot('manual', 1, newer);

    const after = storage.snapshot();
    expect(after[slotKey('manual', 1)]).toBe(
      JSON.stringify(makeEnvelope(newer)),
    );
    for (const [key, value] of Object.entries(before)) {
      if (key === slotKey('manual', 1)) continue;
      expect(after[key]).toBe(value);
    }
    expect(Object.keys(after)).toHaveLength(Object.keys(before).length);
  });

  it('S-03: manual writes at slots 1 and 5 land at their matching keys', async () => {
    const storage = new MemoryStorage();
    const manager = await loadSlotsManager(slotDependencies(storage));
    const first = makeStateDto({ turn: 1 });
    const fifth = makeStateDto({ turn: 5 });

    manager.saveSlot('manual', 1, first);
    manager.saveSlot('manual', 5, fifth);

    expect(storage.writes.map((write) => write.key)).toEqual([
      slotKey('manual', 1),
      slotKey('manual', 5),
    ]);
    expect(storedManualEnvelope(storage, 1)).toEqual(makeEnvelope(first));
    expect(storedManualEnvelope(storage, 5)).toEqual(makeEnvelope(fifth));
  });

  it('S-04: slot 0 raises RangeError for both slot methods and leaves storage unchanged', async () => {
    const storage = new MemoryStorage({ [slotKey('manual', 1)]: '{ kept' });
    const manager = await loadSlotsManager(slotDependencies(storage));
    const before = storage.snapshot();

    expect(() => manager.saveSlot('manual', 0, makeStateDto())).toThrow(
      RangeError,
    );
    expect(() => manager.loadSlot('manual', 0)).toThrow(RangeError);
    expect(storage.snapshot()).toEqual(before);
    expect(storage.writes).toHaveLength(0);
  });

  it('S-05: slot 6 raises RangeError for both slot methods and leaves storage unchanged', async () => {
    const storage = new MemoryStorage({ [slotKey('auto', 6)]: '{ kept' });
    const manager = await loadSlotsManager(slotDependencies(storage));
    const before = storage.snapshot();

    expect(() => manager.saveSlot('auto', 6, makeStateDto())).toThrow(
      RangeError,
    );
    expect(() => manager.loadSlot('auto', 6)).toThrow(RangeError);
    expect(storage.snapshot()).toEqual(before);
    expect(storage.writes).toHaveLength(0);
  });

  it('S-06: non integer and NaN slots raise RangeError for both slot methods', async () => {
    const storage = new MemoryStorage();
    const manager = await loadSlotsManager(slotDependencies(storage));
    const invalid = [1.5, NaN, -1, Infinity];

    for (const slot of invalid) {
      expect(() => manager.saveSlot('manual', slot, makeStateDto())).toThrow(
        RangeError,
      );
      expect(() => manager.loadSlot('auto', slot)).toThrow(RangeError);
    }
    expect(storage.snapshot()).toEqual({});
    expect(storage.writes).toHaveLength(0);
  });

  it('S-07: an auto write with cursor 3 targets auto slot 3 using the live save envelope', async () => {
    const storage = new MemoryStorage({ [CURSOR_KEY]: '3' });
    const manager = await loadSlotsManager(slotDependencies(storage));
    const state = makeStateDto({ turn: 7 });

    manager.saveSlot('auto', 1, state);

    expect(storage.read(slotKey('auto', 3))).toBe(
      JSON.stringify(makeEnvelope(state)),
    );
    expect(storage.writes.map((write) => write.key)).toContain(
      slotKey('auto', 3),
    );
    expect(storage.writes.map((write) => write.key)).toContain(CURSOR_KEY);
    expect(storage.read(CURSOR_KEY)).toBe('4');
    expect(storage.read(SAVE_KEY)).toBeNull();
  });

  it('S-08: each successful auto write advances the cursor to the next position', async () => {
    for (const [from, to] of [
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
    ]) {
      const storage = new MemoryStorage({ [CURSOR_KEY]: String(from) });
      const manager = await loadSlotsManager(slotDependencies(storage));

      manager.saveSlot('auto', 5, makeStateDto());

      expect(storage.read(CURSOR_KEY)).toBe(String(to));
    }
  });

  it('S-09: the sixth auto arrival wraps the cursor and replaces the least recent of five entries', async () => {
    const storage = new MemoryStorage();
    const manager = await loadSlotsManager(slotDependencies(storage));

    for (let arrival = 1; arrival <= 6; arrival += 1) {
      manager.saveSlot('auto', 1, makeStateDto({ turn: arrival }));
    }

    expect(storage.read(CURSOR_KEY)).toBe('2');
    expect(storage.writes.at(-1)?.key).toBe(slotKey('auto', 1));
    expect(storedAutoEnvelope(storage, 1)).toEqual(
      makeEnvelope(makeStateDto({ turn: 6 })),
    );
    expect(storedAutoEnvelope(storage, 2)).toEqual(
      makeEnvelope(makeStateDto({ turn: 2 })),
    );
    expect(storedAutoEnvelope(storage, 5)).toEqual(
      makeEnvelope(makeStateDto({ turn: 5 })),
    );
    const autoSlots = Object.keys(storage.snapshot()).filter(
      (key) => key.startsWith(AUTO_SLOT_PREFIX) && key !== CURSOR_KEY,
    );
    expect(autoSlots).toHaveLength(5);
  });

  it('S-10: a new manager over the same storage writes at the persisted cursor position', async () => {
    const storage = new MemoryStorage();
    let manager = await loadSlotsManager(slotDependencies(storage));
    manager.saveSlot('auto', 1, makeStateDto({ turn: 1 }));
    manager.saveSlot('auto', 1, makeStateDto({ turn: 2 }));
    expect(storage.read(CURSOR_KEY)).toBe('3');

    manager = await loadSlotsManager(slotDependencies(storage));
    manager.saveSlot('auto', 1, makeStateDto({ turn: 3 }));

    expect(storage.writes.at(-1)?.key).toBe(slotKey('auto', 3));
    expect(storedAutoEnvelope(storage, 3)).toEqual(
      makeEnvelope(makeStateDto({ turn: 3 })),
    );
  });

  it('S-11: the first auto write with no cursor key starts at auto slot 1', async () => {
    const storage = new MemoryStorage();
    const manager = await loadSlotsManager(slotDependencies(storage));

    manager.saveSlot('auto', 5, makeStateDto());

    expect(storage.writes.map((write) => write.key)).toContain(
      slotKey('auto', 1),
    );
    expect(storage.writes.map((write) => write.key)).toContain(CURSOR_KEY);
    expect(storage.read(CURSOR_KEY)).toBe('2');
  });

  it('S-12: a valid slot load returns its envelope and writes no key', async () => {
    const state = makeStateDto();
    const storage = new MemoryStorage({
      [slotKey('manual', 2)]: JSON.stringify(makeEnvelope(state)),
    });
    const before = storage.snapshot();
    const manager = await loadSlotsManager(slotDependencies(storage));

    const result = manager.loadSlot('manual', 2);

    expect(result).toEqual({ ok: true, dto: makeEnvelope(state) });
    expect(storage.snapshot()).toEqual(before);
    expect(storage.writes).toHaveLength(0);
  });

  it('S-13: a malformed slot reports invalid-json and leaves every key and quarantine untouched', async () => {
    const storage = seededSlotStorage('{ broken slot json');
    const before = storage.snapshot();
    const manager = await loadSlotsManager(slotDependencies(storage));

    const result = manager.loadSlot('auto', 3);

    expect(result).toEqual({ ok: false, reason: 'invalid-json' });
    expect(storage.snapshot()).toEqual(before);
    expect(storage.writes).toHaveLength(0);
  });

  it('S-14: a slot with version 0 reports wrong-version and writes nothing', async () => {
    const storage = seededSlotStorage(
      JSON.stringify({ ...makeEnvelope(), version: 0 }),
    );
    const before = storage.snapshot();
    const manager = await loadSlotsManager(slotDependencies(storage));

    const result = manager.loadSlot('auto', 3);

    expect(result).toEqual({ ok: false, reason: 'wrong-version' });
    expect(storage.snapshot()).toEqual(before);
    expect(storage.writes).toHaveLength(0);
  });

  it('S-15: a slot with a version above 1 reports newer-version and writes nothing', async () => {
    const storage = seededSlotStorage(
      JSON.stringify({ ...makeEnvelope(), version: 2 }),
    );
    const before = storage.snapshot();
    const manager = await loadSlotsManager(slotDependencies(storage));

    const result = manager.loadSlot('auto', 3);

    expect(result).toEqual({ ok: false, reason: 'newer-version' });
    expect(storage.snapshot()).toEqual(before);
    expect(storage.writes).toHaveLength(0);
  });

  it('S-16: a wrong shaped slot reports invalid-shape and writes nothing', async () => {
    const storage = seededSlotStorage(
      envelopeText({ ...makeStateDto(), turn: 'four' }),
    );
    const before = storage.snapshot();
    const manager = await loadSlotsManager(slotDependencies(storage));

    const result = manager.loadSlot('auto', 3);

    expect(result).toEqual({ ok: false, reason: 'invalid-shape' });
    expect(storage.snapshot()).toEqual(before);
    expect(storage.writes).toHaveLength(0);
  });

  it('S-17: a slot with an absent content reference reports invalid-content and writes nothing', async () => {
    const storage = seededSlotStorage(JSON.stringify(makeEnvelope()));
    const before = storage.snapshot();
    const manager = await loadSlotsManager(
      slotDependencies(
        storage,
        new FixedClock(),
        makeBundle({ emptyContent: true }),
      ),
    );

    const result = manager.loadSlot('auto', 3);

    expect(result).toEqual({ ok: false, reason: 'invalid-content' });
    expect(storage.snapshot()).toEqual(before);
    expect(storage.writes).toHaveLength(0);
  });

  it('S-18: no slot read creates a quarantine record, failed or otherwise', async () => {
    const validStorage = new MemoryStorage({
      [slotKey('manual', 1)]: JSON.stringify(makeEnvelope()),
    });
    const validManager = await loadSlotsManager(slotDependencies(validStorage));
    expect(validManager.loadSlot('manual', 1).ok).toBe(true);
    expect(validStorage.read(QUARANTINE_KEY)).toBeNull();

    const failedStorage = seededSlotStorage('{ broken');
    const failedManager = await loadSlotsManager(
      slotDependencies(failedStorage),
    );
    expect(failedManager.loadSlot('auto', 3).ok).toBe(false);
    expect(failedStorage.read(QUARANTINE_KEY)).toBe(quarantineRecord);
    expect(failedStorage.writes).toHaveLength(0);
  });

  it('S-19: a failed slot load leaves the live save, all ten slots and the cursor unchanged', async () => {
    const storage = seededSlotStorage('{ broken');
    const before = storage.snapshot();
    const manager = await loadSlotsManager(slotDependencies(storage));

    expect(manager.loadSlot('auto', 3).ok).toBe(false);
    expect(Object.keys(before)).toContain(SAVE_KEY);
    expect(Object.keys(before)).toContain(CURSOR_KEY);
    expect(
      Object.keys(before).filter((key) => key.startsWith(SLOT_KEY_PREFIX)),
    ).toHaveLength(11);
    expect(storage.snapshot()).toEqual(before);
  });

  it('S-24: slot writes and the live save use the same clock supplied savedAt', async () => {
    const storage = new MemoryStorage();
    const manager = await loadSlotsManager(
      slotDependencies(storage, new FixedClock(IMPORTED_ISO)),
    );
    const state = makeStateDto();

    manager.saveSlot('manual', 1, state);
    manager.save(state);

    const slotText = storage.read(slotKey('manual', 1)) ?? 'null';
    const liveText = storage.read(SAVE_KEY) ?? 'null';
    const slot = JSON.parse(slotText) as { readonly savedAt?: unknown };
    const live = JSON.parse(liveText) as { readonly savedAt?: unknown };
    expect(slot.savedAt).toBe(IMPORTED_ISO);
    expect(live.savedAt).toBe(IMPORTED_ISO);
    expect(storage.read(slotKey('manual', 1))).toBe(storage.read(SAVE_KEY));
  });

  it('S-25: slot text keeps schema version 1 and adds no persisted field', async () => {
    const storage = new MemoryStorage();
    const manager = await loadSlotsManager(slotDependencies(storage));
    const state = makeStateDto();

    manager.saveSlot('manual', 1, state);

    const parsed = JSON.parse(
      storage.read(slotKey('manual', 1)) ?? 'null',
    ) as Record<string, unknown>;
    const directiveKeys = Object.keys(instructionFields());
    expect(new Set(Object.keys(parsed))).toEqual(
      new Set(['version', 'savedAt', 'state', ...directiveKeys]),
    );
    expect(parsed['version']).toBe(1);
    expect(manager.loadSlot('manual', 1)).toEqual({
      ok: true,
      dto: makeEnvelope(state),
    });
  });

  it('S-26: slot JSON omits score and restore derives it from earned progress', async () => {
    const state = makeStateDto({
      progress: [
        {
          worldId: 'world-stub',
          areaId: 'area-stub',
          visitedRooms: [],
          completedTopics: [],
          earnedScore: 3,
          maxScore: 10,
        },
      ],
    });
    const storage = new MemoryStorage();
    const manager = await loadSlotsManager(slotDependencies(storage));

    manager.saveSlot('manual', 1, state);

    const slotText = storage.read(slotKey('manual', 1)) ?? 'null';
    const parsed = JSON.parse(slotText) as {
      readonly state?: Record<string, unknown>;
    };
    expect(parsed).not.toHaveProperty('score');
    expect(parsed.state).not.toHaveProperty('score');
    const result = manager.loadSlot('manual', 1);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(manager.restore(result.dto).score).toBe(3);
    }
  });

  it('S-27: rngSeed survives a slot round trip so the seeded sequence resumes', async () => {
    const storage = new MemoryStorage();
    const manager = await loadSlotsManager(slotDependencies(storage));
    const beforeRandom = new SequenceRandom(SEED);
    beforeRandom.nextInt(10);
    beforeRandom.nextInt(10);
    beforeRandom.nextInt(10);

    manager.saveSlot('manual', 1, makeStateDto({ rngSeed: beforeRandom.seed }));
    const result = manager.loadSlot('manual', 1);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.dto.state.rngSeed).toBe(beforeRandom.seed);
    const restored = manager.restore(result.dto);
    expect(restored.rngSeed).toBe(beforeRandom.seed);
    const expectedRandom = new SequenceRandom(result.dto.state.rngSeed);
    const afterRandom = new SequenceRandom(restored.rngSeed);
    expect([
      afterRandom.nextInt(10),
      afterRandom.nextInt(10),
      afterRandom.nextInt(10),
    ]).toEqual([
      expectedRandom.nextInt(10),
      expectedRandom.nextInt(10),
      expectedRandom.nextInt(10),
    ]);
  });

  it('S-28: an existing quarantine record survives every slot write unchanged', async () => {
    const storage = new MemoryStorage({ [QUARANTINE_KEY]: quarantineRecord });
    const manager = await loadSlotsManager(slotDependencies(storage));

    manager.saveSlot('manual', 1, makeStateDto({ turn: 1 }));
    manager.saveSlot('auto', 1, makeStateDto({ turn: 2 }));

    expect(storage.read(QUARANTINE_KEY)).toBe(quarantineRecord);
    expect(storage.writes.map((write) => write.key)).not.toContain(
      QUARANTINE_KEY,
    );
  });

  it('S-29: duplicate progress and duplicate owners report invalid-content from the shared validate', async () => {
    const duplicateProgress = makeStateDto({
      progress: [
        {
          worldId: 'world-stub',
          areaId: 'area-stub',
          visitedRooms: [],
          completedTopics: [],
          earnedScore: 1,
          maxScore: 10,
        },
        {
          worldId: 'world-stub',
          areaId: 'area-stub',
          visitedRooms: [],
          completedTopics: [],
          earnedScore: 2,
          maxScore: 10,
        },
      ],
    });
    const duplicateOwner = makeStateDto({
      rooms: { 'room-stub-start': { inventory: ['lamp'] } },
    });
    const storage = new MemoryStorage({
      [slotKey('manual', 3)]: JSON.stringify(makeEnvelope(duplicateProgress)),
      [slotKey('manual', 4)]: JSON.stringify(makeEnvelope(duplicateOwner)),
    });
    const before = storage.snapshot();
    const manager = await loadSlotsManager(slotDependencies(storage));

    expect(manager.loadSlot('manual', 3)).toEqual({
      ok: false,
      reason: 'invalid-content',
    });
    expect(manager.loadSlot('manual', 4)).toEqual({
      ok: false,
      reason: 'invalid-content',
    });
    expect(storage.snapshot()).toEqual(before);
    expect(storage.writes).toHaveLength(0);
  });

  it('I23-CURSOR: auto writes claim the cursor before the slot, wrapping 5 to 1', async () => {
    const storage = new MemoryStorage();
    const manager = await loadSlotsManager(slotDependencies(storage));

    for (let arrival = 1; arrival <= 6; arrival += 1) {
      manager.saveSlot('auto', 1, makeStateDto({ turn: arrival }));
    }

    expect(storage.writes.map((write) => write.key)).toEqual([
      CURSOR_KEY,
      slotKey('auto', 1),
      CURSOR_KEY,
      slotKey('auto', 2),
      CURSOR_KEY,
      slotKey('auto', 3),
      CURSOR_KEY,
      slotKey('auto', 4),
      CURSOR_KEY,
      slotKey('auto', 5),
      CURSOR_KEY,
      slotKey('auto', 1),
    ]);
    const cursorValues = storage.writes
      .filter((write) => write.key === CURSOR_KEY)
      .map((write) => write.json);
    expect(cursorValues).toEqual(['2', '3', '4', '5', '1', '2']);
    expect(storage.read(CURSOR_KEY)).toBe('2');

    const before = storage.snapshot();
    expect(() => manager.saveSlot('auto', 0, makeStateDto())).toThrow(
      RangeError,
    );
    expect(storage.snapshot()).toEqual(before);
    expect(storage.writes).toHaveLength(12);
  });
});
