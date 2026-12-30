// Red tests for fixture-keyed room state: creation, save validation and unique
// ownership (architecture.md §5; application-and-ui.md §3.2;
// storage-schema.md §3.3/§7/§8; shared-rules.md §5). All storage is in-memory.
import { describe, expect, it } from 'vitest';
import type { ContentBundle } from '../../src/content/ContentBundle';
import { QUARANTINE_KEY, SAVE_KEY } from '../../src/application/SaveManager';
import {
  catalogueOf,
  envelopeText,
  FIXED_ISO,
  makeRuntimeState,
  makeStateDto,
  MemoryStorage,
  loadSaveManager,
  type SaveManagerDependencies,
} from '../fixtures/persistence';
import { scopedAliases } from '../fixtures/aliases';
import {
  applyEffects,
  BLOCK_ITEM_ID,
  DUCK_ITEM_ID,
  FIXTURE_ITEM_ID,
  fixtureBundle,
  KEY_ITEM_ID,
  loadCreateInitial,
  NPC_ID,
  ownersOf,
  START_ROOM_ID,
} from '../fixtures/ducks';

function fixtureSaveManager(bundle: ContentBundle) {
  return loadSaveManager({
    storage: new MemoryStorage(),
    clock: { now: () => FIXED_ISO },
    bundle,
  } satisfies SaveManagerDependencies);
}

function cleanDto() {
  const base = makeStateDto();
  return makeStateDto({
    player: { ...base.player, inventory: [] },
    rooms: {
      [START_ROOM_ID]: { inventory: [] },
      [FIXTURE_ITEM_ID]: { inventory: [DUCK_ITEM_ID] },
    },
    flags: {},
    quizAttempts: {},
    progress: [],
  });
}

describe('fixture-keyed state (storage-schema.md §3.3)', () => {
  it('DUCK-11: createInitial() seeds a rooms record keyed by the fixture item ID', async () => {
    const createInitial = await loadCreateInitial();

    const state = createInitial(fixtureBundle());

    expect(
      state.rooms[FIXTURE_ITEM_ID],
      'createInitial must seed a room-state record for a declared fixture owner (architecture.md §5)',
    ).toBeDefined();
    expect(
      state.rooms[FIXTURE_ITEM_ID]?.inventory,
      'the fixture record must hold its authored item',
    ).toContain(DUCK_ITEM_ID);
  });

  it('DUCK-12: a fresh game puts the item in exactly one owner list, not the room', async () => {
    const createInitial = await loadCreateInitial();

    const state = createInitial(fixtureBundle());
    const owners = ownersOf(state, DUCK_ITEM_ID);

    expect(
      state.rooms[START_ROOM_ID]?.inventory ?? [],
      'the fixture-held item must not start in the room inventory',
    ).not.toContain(DUCK_ITEM_ID);
    expect(
      owners,
      'an item must occur in exactly one owner list (storage-schema.md §3.3.1)',
    ).toHaveLength(1);
    expect(owners).toEqual([FIXTURE_ITEM_ID]);
  });

  it('DUCK-13: a saved DTO with a fixture-keyed rooms entry validates and restores', async () => {
    const saveManager = await fixtureSaveManager(fixtureBundle());
    const text = envelopeText(cleanDto());

    const result = saveManager.validate(text);
    expect(
      result.ok,
      'the fixture item key is already accepted by validation',
    ).toBe(true);
    if (!result.ok) return;
    const restored = saveManager.restore(result.dto);
    expect(restored.rooms[FIXTURE_ITEM_ID]?.inventory).toContain(DUCK_ITEM_ID);
  });

  it('DUCK-14: a rooms key naming no declared room or item is quarantined and boot continues', async () => {
    const storage = new MemoryStorage();
    const saveManager = await loadSaveManager({
      storage,
      clock: { now: () => FIXED_ISO },
      bundle: fixtureBundle(),
    });
    const base = cleanDto();
    const bad = {
      ...base,
      rooms: {
        ...base.rooms,
        'room-not-declared': { inventory: [] },
      },
    };
    storage.write(SAVE_KEY, envelopeText(bad));

    const result = saveManager.load();

    expect(result.ok).toBe(false);
    if (result.ok)
      throw new Error('a save with an undeclared rooms key must fail');
    expect(
      result.reason,
      'the live save must be rejected as invalid-content',
    ).toBe('invalid-content');
    expect(
      storage.read(QUARANTINE_KEY),
      'the bad save must be quarantined while boot continues (storage-schema.md §9)',
    ).not.toBeNull();
  });

  it('DUCK-15: a transfer between player, NPC and fixture owners keeps one owner', async () => {
    const bundle: ContentBundle = {
      ...fixtureBundle(),
      actors: catalogueOf([
        {
          id: NPC_ID,
          aliases: scopedAliases('helper'),
          initialStateId: 'idle',
        },
      ]),
    };
    const dto = makeStateDto({
      player: {
        ...makeStateDto().player,
        inventory: [KEY_ITEM_ID, BLOCK_ITEM_ID],
      },
      rooms: {
        [START_ROOM_ID]: { inventory: [FIXTURE_ITEM_ID] },
        [FIXTURE_ITEM_ID]: { inventory: [] },
      },
      npcs: {
        [NPC_ID]: {
          stateId: 'idle',
          knownTopics: [],
          inventory: [],
          topicUses: {},
        },
      },
    });
    const state = makeRuntimeState(dto);
    const steps = [
      { fromOwnerId: 'player', toOwnerId: NPC_ID },
      { fromOwnerId: NPC_ID, toOwnerId: FIXTURE_ITEM_ID },
      { fromOwnerId: FIXTURE_ITEM_ID, toOwnerId: 'player' },
    ] as const;

    expect(ownersOf(state, BLOCK_ITEM_ID)).toEqual(['player']);
    for (const step of steps) {
      applyEffects(
        state,
        [
          {
            kind: 'transfer-item',
            itemId: BLOCK_ITEM_ID,
            ...step,
          },
        ],
        bundle,
      );
      expect(
        ownersOf(state, BLOCK_ITEM_ID),
        'transfer-item must leave the item in exactly one owner list (shared-rules.md §5)',
      ).toEqual([step.toOwnerId]);
    }
  });
});
