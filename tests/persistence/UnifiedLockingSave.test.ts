// UL-29, UL-30, UL-52..UL-61: the unified `open:`/`unlocked:` flags in the
// initial state and in save validation, quarantine and import
// (unified-locking §3; storage-schema.md §3.3, §8, §9, §11, §12). Storage and
// clock are injected in-memory fakes; no real localStorage, wall clock,
// network or authored YAML is used.
import { describe, expect, it } from 'vitest';
import { createInitial } from '../../src/core/GameState';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import { QUARANTINE_KEY, SAVE_KEY } from '../../src/application/SaveManager';
import { scopedAliases } from '../fixtures/aliases';
import {
  FIXED_ISO,
  MemoryStorage,
  envelopeText,
  loadGame,
  loadSaveManager,
  makeBundle,
  makeGameDependencies,
  makeStateDto,
} from '../fixtures/persistence';
import { catalogueOf } from '../fixtures/persistence';

const FIXTURE_ID = 'item-fixture-cabinet';
const KEY_ID = 'item-fixture-key';

function fixtureItem(
  id: string,
  name: string,
  extra: Record<string, unknown> = {},
): ItemDefinition {
  return {
    id,
    name,
    aliases: scopedAliases(name.toLowerCase()),
    portable: false,
    description: `${name}.`,
    initialRoom: 'room-stub-start',
    ...extra,
  } as ItemDefinition;
}

function lockBundle(): ContentBundle {
  const base = makeBundle();
  return {
    ...base,
    items: catalogueOf([
      fixtureItem(FIXTURE_ID, 'Practice cabinet', {
        fixture: 'container',
        locked: false,
      }),
      fixtureItem(KEY_ID, 'Practice key', { portable: true }),
    ]),
  };
}

function managerDependencies(
  storage = new MemoryStorage(),
  bundle: ContentBundle = makeBundle(),
) {
  return { storage, clock: { now: () => FIXED_ISO }, bundle };
}

describe('unified locking initial state (UL-29, UL-30)', () => {
  it('UL-29: locked: false seeds unlocked:<id> at new game and not open:<id>', () => {
    const state = createInitial(lockBundle());

    expect(state.flags[`unlocked:${FIXTURE_ID}`]).toBe(true);
    expect(state.flags[`open:${FIXTURE_ID}`]).toBeUndefined();
  });

  it('UL-30: a seeded unlocked flag is part of the save DTO and survives save -> validate -> restore', async () => {
    const storage = new MemoryStorage();
    const manager = await loadSaveManager(
      managerDependencies(storage, lockBundle()),
    );
    const state = createInitial(lockBundle());

    const dto = manager.buildDto(state);
    expect(dto.state.flags[`unlocked:${FIXTURE_ID}`]).toBe(true);

    const validated = manager.validate(JSON.stringify(dto));
    expect(validated.ok).toBe(true);
    if (!validated.ok) throw new Error('the seeded save must validate');
    expect(manager.restore(validated.dto).flags[`unlocked:${FIXTURE_ID}`]).toBe(
      true,
    );
  });
});

describe('unified locking save validation (UL-52..UL-59)', () => {
  it('UL-52: validate accepts open:<declaredItemId> with either boolean value', async () => {
    const manager = await loadSaveManager(managerDependencies());
    for (const value of [true, false]) {
      const result = manager.validate(
        envelopeText(makeStateDto({ flags: { 'open:lamp': value } })),
      );
      expect(result.ok, `open:lamp = ${String(value)}`).toBe(true);
    }
  });

  it('UL-53: validate accepts unlocked:<declaredItemId> with either boolean value', async () => {
    const manager = await loadSaveManager(managerDependencies());
    for (const value of [true, false]) {
      const result = manager.validate(
        envelopeText(makeStateDto({ flags: { 'unlocked:key': value } })),
      );
      expect(result.ok, `unlocked:key = ${String(value)}`).toBe(true);
    }
  });

  it('UL-54: open:<undeclaredItemId> is rejected as invalid-content', async () => {
    const manager = await loadSaveManager(managerDependencies());
    const text = envelopeText(
      makeStateDto({ flags: { 'open:item-nope': true } }),
    );
    expect(manager.validate(text)).toEqual({
      ok: false,
      reason: 'invalid-content',
    });
  });

  it('UL-55: unlocked:<undeclaredItemId> is rejected as invalid-content', async () => {
    const manager = await loadSaveManager(managerDependencies());
    const text = envelopeText(
      makeStateDto({ flags: { 'unlocked:item-nope': true } }),
    );
    expect(manager.validate(text)).toEqual({
      ok: false,
      reason: 'invalid-content',
    });
  });

  it('UL-56: an empty ID after either prefix is rejected as invalid-content', async () => {
    const manager = await loadSaveManager(managerDependencies());
    for (const flag of ['open:', 'unlocked:']) {
      const text = envelopeText(makeStateDto({ flags: { [flag]: true } }));
      expect(manager.validate(text), flag).toEqual({
        ok: false,
        reason: 'invalid-content',
      });
    }
  });

  it('UL-57: old door/container prefixes are not migrated, not validated and carry no lock state', async () => {
    const manager = await loadSaveManager(managerDependencies());
    const dto = makeStateDto({
      // Undeclared item IDs: if the old door-only reference check (or any
      // shim for the retired prefixes) were still active, this would be
      // invalid-content instead of passing as an ignored extra flag.
      flags: {
        'door-open:item-nope': true,
        'container-open:item-nope': true,
        'door-unlocked:item-nope': true,
        'container-unlocked:item-nope': true,
      },
    });

    // Unknown extra flags stay ignored by validation (storage-schema.md §8.1)...
    const result = manager.validate(envelopeText(dto));
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error('legacy flags must not fail validation');

    // ...and restore performs no shim: the unified keys stay absent.
    const restored = manager.restore(result.dto);
    expect(restored.flags['open:item-nope']).toBeUndefined();
    expect(restored.flags['unlocked:item-nope']).toBeUndefined();
  });

  it('UL-58: open/unlocked on a declared non-fixture passes; the check is declared-item membership only', async () => {
    const manager = await loadSaveManager(managerDependencies());
    // `lamp` is a declared portable item, not a fixture.
    const text = envelopeText(
      makeStateDto({ flags: { 'open:lamp': true, 'unlocked:lamp': true } }),
    );
    expect(manager.validate(text).ok).toBe(true);
  });

  it('UL-59: valid open/unlocked flags round-trip through save -> validate -> restore unchanged', async () => {
    const manager = await loadSaveManager(managerDependencies());
    const flags = {
      'open:lamp': true,
      'unlocked:lamp': false,
      'open:key': false,
      'unlocked:key': true,
    };

    const result = manager.validate(envelopeText(makeStateDto({ flags })));
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error('the flags must validate');
    expect(manager.restore(result.dto).flags).toEqual(flags);
  });
});

describe('unified locking quarantine and import (UL-60, UL-61)', () => {
  it('UL-60: an invalid live save is quarantined as invalid-content and an existing quarantine is kept', async () => {
    const raw = envelopeText(
      makeStateDto({ flags: { 'open:item-nope': true } }),
    );
    const storage = new MemoryStorage({ [SAVE_KEY]: raw });
    const manager = await loadSaveManager(managerDependencies(storage));

    expect(manager.load()).toEqual({ ok: false, reason: 'invalid-content' });
    const first = storage.read(QUARANTINE_KEY);
    expect(JSON.parse(first ?? 'null')).toEqual({
      quarantinedAt: FIXED_ISO,
      reason: 'invalid-content',
      raw,
    });

    storage.write(SAVE_KEY, envelopeText(makeStateDto({ flags: {} })));
    expect(manager.load().ok).toBe(true);
    expect(storage.read(QUARANTINE_KEY), 'never overwritten').toBe(first);
  });

  it('UL-61: a failed import leaves the live save and quarantine untouched', async () => {
    const storage = new MemoryStorage({
      [SAVE_KEY]: envelopeText(makeStateDto()),
      [QUARANTINE_KEY]: JSON.stringify({
        quarantinedAt: FIXED_ISO,
        reason: 'invalid-json',
        raw: '{ old bad save',
      }),
    });
    const saveManager = await loadSaveManager(managerDependencies(storage));
    const game = await loadGame(makeGameDependencies({ storage, saveManager }));
    const before = storage.snapshot();

    const result = game.importSave(
      envelopeText(makeStateDto({ flags: { 'unlocked:item-nope': true } })),
    );

    expect(result).toEqual({ ok: false, reason: 'invalid-content' });
    expect(storage.snapshot()).toEqual(before);
  });
});
