// E-06 to E-12 — canonical slot confirmation copy and the unchanged state or
// storage after failed loads. Contract: application-and-ui.md §4.1 and
// storage-schema.md §10, §12. All collaborators are injected in-memory fakes;
// no real storage, clock, random source or DOM is used.
import { describe, expect, it } from 'vitest';
import { slotKey } from '../../src/application/SaveManager';
import { FIXED_ISO, envelopeText, makeStateDto } from '../fixtures/persistence';
import { hasEndEvent, makeSetup, messageTexts } from '../fixtures/slotGame';

describe('Canonical slot copy (application-and-ui.md §4.1)', () => {
  it('E-06: a fresh slot save and an overwrite both confirm with the slot saved line', async () => {
    const setup = await makeSetup();

    expect(messageTexts(setup.game.submit('save 3'))).toEqual([
      'Game saved to slot 3.',
    ]);
    expect(messageTexts(setup.game.submit('save 3'))).toEqual([
      'Game saved to slot 3.',
    ]);
    expect(setup.recorder.slotWrites).toHaveLength(2);
    expect(
      setup.storage.writes.filter(
        (write) => write.key === slotKey('manual', 3),
      ),
    ).toHaveLength(2);
  });

  it('E-07: a successful slot load confirms with the slot loaded line', async () => {
    const setup = await makeSetup({
      storageEntries: {
        [slotKey('manual', 2)]: envelopeText(makeStateDto({ turn: 6 })),
      },
    });

    const batch = setup.game.submit('load 2');

    expect(messageTexts(batch)).toEqual(['Game loaded from slot 2.']);
    expect(setup.recorder.slotLoads[0]).toMatchObject({
      bank: 'manual',
      slot: 2,
    });
  });

  it('E-08: loading an absent slot reports the empty slot line and changes nothing', async () => {
    const setup = await makeSetup();
    const before = setup.storage.snapshot();

    const batch = setup.game.submit('load 3');

    expect(messageTexts(batch)).toEqual(['No saved game in slot 3.']);
    expect(setup.game.getViewData().turn).toBe(0);
    expect(setup.storage.snapshot()).toEqual(before);
    expect(setup.storage.writes).toEqual([]);
  });

  it('E-09: a slot whose text fails validation reports the invalid slot line and changes nothing', async () => {
    const wrongVersion = JSON.stringify({
      version: 0,
      savedAt: FIXED_ISO,
      state: makeStateDto(),
    });
    for (const text of ['{', wrongVersion]) {
      const setup = await makeSetup({
        storageEntries: { [slotKey('manual', 4)]: text },
      });
      const before = setup.storage.snapshot();

      const batch = setup.game.submit('load 4');

      expect(messageTexts(batch)).toEqual(['That slot could not be loaded.']);
      expect(setup.game.getViewData().turn).toBe(0);
      expect(setup.storage.snapshot()).toEqual(before);
      expect(setup.storage.writes).toEqual([]);
    }
  });

  it('E-10: live save and live load keep their canonical copy beside slot actions', async () => {
    const setup = await makeSetup();

    expect(messageTexts(setup.game.submit('save'))).toEqual(['Game saved.']);
    expect(messageTexts(setup.game.submit('load'))).toEqual(['Game loaded.']);
    expect(messageTexts(setup.game.submit('save 3'))).toEqual([
      'Game saved to slot 3.',
    ]);
    expect(messageTexts(setup.game.submit('save'))).toEqual(['Game saved.']);

    const fresh = await makeSetup();

    expect(messageTexts(fresh.game.submit('load'))).toEqual([
      'No saved game could be loaded.',
    ]);
    expect(messageTexts(fresh.game.submit('save 1'))).toEqual([
      'Game saved to slot 1.',
    ]);
    expect(messageTexts(fresh.game.submit('load'))).toEqual([
      'No saved game could be loaded.',
    ]);
  });

  it('E-11: a failed slot load leaves state and storage untouched and emits no end event', async () => {
    const setup = await makeSetup({
      storageEntries: { [slotKey('manual', 5)]: '{' },
    });
    const before = setup.storage.snapshot();
    const beforeView = setup.game.getViewData();

    const batch = setup.game.submit('load 5');

    expect(messageTexts(batch)).toEqual(['That slot could not be loaded.']);
    expect(setup.game.getViewData()).toMatchObject({
      turn: beforeView.turn,
      status: beforeView.status,
    });
    expect(setup.storage.snapshot()).toEqual(before);
    expect(setup.storage.writes).toEqual([]);
    expect(setup.storage.removals).toEqual([]);
    expect(setup.recorder.saves).toHaveLength(0);
    expect(hasEndEvent(batch)).toBe(false);
  });

  it('E-12: loading a won or lost slot refreshes the view without re-emitting an end event', async () => {
    for (const status of ['won', 'lost'] as const) {
      const setup = await makeSetup({
        storageEntries: {
          [slotKey('manual', 1)]: envelopeText(
            makeStateDto({ turn: 5, status }),
          ),
        },
      });

      const batch = setup.game.submit('load 1');

      expect(messageTexts(batch)).toEqual(['Game loaded from slot 1.']);
      expect(setup.game.getViewData().status).toBe(status);
      expect(hasEndEvent(batch)).toBe(false);
      expect(hasEndEvent(setup.bus.batches.flat())).toBe(false);
    }
  });
});
