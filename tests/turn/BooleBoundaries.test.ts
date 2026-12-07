// BSP-30 and BSP-31: the repeat-success and no-useText boundaries of the
// authored-use seam.
import { describe, expect, it } from 'vitest';
import { loadVerbTable } from '../fixtures/parser';
import {
  AND_LEFT,
  booleBundle,
  booleItems,
  booleState,
  LEFT_BELL_ID,
  LEFT_BELL_SUCCESS,
  ROOM_SERVANTS_HALL,
  runBooleCommand,
  UNRELATED_FLAG,
} from '../fixtures/booleProducers';
import {
  DIAL_ID,
  DIAL_ROOM_ID,
  dialItem,
  dialPrerequisiteFlags,
  useSeamBundle,
  useSeamState,
} from '../fixtures/useSeamFixtures';

describe('Boole producer boundaries (BSP-30, BSP-31)', () => {
  it('BSP-30: a repeat simple use speaks the same success and re-applies the true flag', async () => {
    const table = await loadVerbTable();
    const bundle = booleBundle(booleItems('leftBell'));
    const state = booleState({
      roomId: ROOM_SERVANTS_HALL,
      inventory: [LEFT_BELL_ID],
      flags: { [AND_LEFT]: true, [UNRELATED_FLAG]: true },
    });

    const run = runBooleCommand(table, 'use left bell cord', state, bundle);

    expect(run.messages).toEqual([LEFT_BELL_SUCCESS]);
    // No `repeated` copy exists for AUTHORED_USES rows: the flag is applied
    // again and the applier publishes the same true value.
    expect(run.flagEvents).toEqual([{ flag: AND_LEFT, value: true }]);
    expect(run.changedFlags).toEqual([]);
  });

  it('BSP-31: a flag-setting authored row without useText speaks the description and sets no flag', async () => {
    const table = await loadVerbTable();
    // No Boole producer row exists at baseline, so the current branch is pinned
    // through the existing dial row: it declares a set flag and prerequisites.
    const item = dialItem(undefined);
    const state = useSeamState({
      roomId: DIAL_ROOM_ID,
      roomInventory: [DIAL_ID],
      flags: dialPrerequisiteFlags(),
    });
    const bundle = useSeamBundle([item]);

    const run = runBooleCommand(table, 'use assistance dial', state, bundle);

    expect(run.messages).toEqual([item.description]);
    expect(run.changedFlags).toEqual([]);
    expect(run.afterSnapshot).toBe(run.beforeSnapshot);
    expect(state.flags['assistance-dial-calibrated']).toBeUndefined();
  });
});
