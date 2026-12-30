// Red tests for slots-core matrix IDs S-20..S-23. The summary shape and bank
// ordering are canonical in storage-schema.md §10 and application-and-ui.md §7.2.
import { describe, expect, it } from 'vitest';
import { SAVE_KEY, slotKey } from '../../src/application/SaveManager';
import {
  FIXED_ISO,
  MemoryStorage,
  makeEnvelope,
  makeStateDto,
} from '../fixtures/persistence';
import { loadSlotsManager, slotDependencies } from '../fixtures/slots';
import type { SlotSummary } from '../fixtures/slots';

function summaryOf(
  summaries: readonly SlotSummary[],
  bank: 'manual' | 'auto',
  number: number,
): SlotSummary {
  const found = summaries.find(
    (entry) => entry.bank === bank && entry.number === number,
  );
  expect(found, `expected a summary for ${bank} slot ${number}`).toBeDefined();
  return found as SlotSummary;
}

describe('SaveManager slot summaries', () => {
  it('S-20: an absent slot is summarised as empty with no optional fields', async () => {
    const storage = new MemoryStorage({
      [SAVE_KEY]: JSON.stringify(makeEnvelope()),
    });
    const manager = await loadSlotsManager(slotDependencies(storage));

    const summary = summaryOf(manager.slotSummaries(), 'manual', 1);

    expect(summary).toEqual({ bank: 'manual', number: 1, status: 'empty' });
    expect(summary).not.toHaveProperty('savedAt');
    expect(summary).not.toHaveProperty('position');
    expect(summary).not.toHaveProperty('turn');
  });

  it('S-21: a valid slot summary carries savedAt, position and turn', async () => {
    const state = makeStateDto();
    const storage = new MemoryStorage({
      [slotKey('manual', 2)]: JSON.stringify(makeEnvelope(state)),
    });
    const manager = await loadSlotsManager(slotDependencies(storage));

    const summary = summaryOf(manager.slotSummaries(), 'manual', 2);

    expect(summary).toEqual({
      bank: 'manual',
      number: 2,
      status: 'valid',
      savedAt: FIXED_ISO,
      position: state.player.position,
      turn: state.turn,
    });
  });

  it('S-22: an invalid slot summary carries only status and loadSlot reports its reason', async () => {
    const invalidState = makeStateDto({
      rooms: { 'room-stub-start': { inventory: ['lamp'] } },
    });
    const storage = new MemoryStorage({
      [slotKey('auto', 4)]: JSON.stringify(makeEnvelope(invalidState)),
    });
    const before = storage.snapshot();
    const manager = await loadSlotsManager(slotDependencies(storage));

    const summary = summaryOf(manager.slotSummaries(), 'auto', 4);

    expect(summary).toEqual({ bank: 'auto', number: 4, status: 'invalid' });
    expect(summary).not.toHaveProperty('savedAt');
    expect(summary).not.toHaveProperty('position');
    expect(summary).not.toHaveProperty('turn');
    expect(manager.loadSlot('auto', 4)).toEqual({
      ok: false,
      reason: 'invalid-content',
    });
    expect(storage.snapshot()).toEqual(before);
    expect(storage.writes).toHaveLength(0);
  });

  it('S-23: fresh storage yields ten empty summaries, manual 1 to 5 then auto 1 to 5', async () => {
    const manager = await loadSlotsManager(
      slotDependencies(new MemoryStorage()),
    );

    expect(manager.slotSummaries()).toEqual([
      { bank: 'manual', number: 1, status: 'empty' },
      { bank: 'manual', number: 2, status: 'empty' },
      { bank: 'manual', number: 3, status: 'empty' },
      { bank: 'manual', number: 4, status: 'empty' },
      { bank: 'manual', number: 5, status: 'empty' },
      { bank: 'auto', number: 1, status: 'empty' },
      { bank: 'auto', number: 2, status: 'empty' },
      { bank: 'auto', number: 3, status: 'empty' },
      { bank: 'auto', number: 4, status: 'empty' },
      { bank: 'auto', number: 5, status: 'empty' },
    ]);
  });
});
