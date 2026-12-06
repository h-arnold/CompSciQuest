// BSP-17 to BSP-22: the pantry levers, the pantry row check and the study
// compound-row dial. Every case drives the real verb table and handler.
import { describe, expect, it } from 'vitest';
import { loadVerbTable } from '../fixtures/parser';
import {
  booleBundle,
  booleItems,
  booleState,
  CANDLE_00,
  CANDLE_01,
  CANDLE_10,
  CANDLE_11,
  CHECK_DIAL_ID,
  CHECK_PLATE_ID,
  COMPOUND_ROWS,
  DIAL_BLOCKED,
  DIAL_BLOCKED_PLAIN,
  DIAL_SUCCESS,
  LEVER_A,
  LEVER_A_ID,
  LEVER_A_SUCCESS,
  LEVER_B,
  LEVER_B_ID,
  LEVER_B_SUCCESS,
  litCandles,
  PANTRY_ROW,
  PLATE_BLOCKED,
  PLATE_SUCCESS,
  ROOM_BOOLE_STUDY,
  ROOM_PANTRY,
  runBooleCommand,
  UNRELATED_FLAG,
} from '../fixtures/booleProducers';

describe('Boole pantry and compound-row producers (BSP-17 to BSP-22)', () => {
  it('BSP-17: lever A sets only lever-a-set and speaks the authored success', async () => {
    const table = await loadVerbTable();
    const bundle = booleBundle(booleItems('leverA'));
    const state = booleState({
      roomId: ROOM_PANTRY,
      inventory: [LEVER_A_ID],
      flags: { [UNRELATED_FLAG]: true },
    });

    const run = runBooleCommand(table, 'use lever A', state, bundle);

    expect(run.messages).toEqual([LEVER_A_SUCCESS]);
    expect(run.changedFlags).toEqual([LEVER_A]);
  });

  it('BSP-18: lever B sets only lever-b-set and leaves lever-a-set alone', async () => {
    const table = await loadVerbTable();
    const bundle = booleBundle(booleItems('leverB'));
    const state = booleState({
      roomId: ROOM_PANTRY,
      inventory: [LEVER_B_ID],
      flags: { [UNRELATED_FLAG]: true },
    });

    const run = runBooleCommand(table, 'use lever B', state, bundle);

    expect(run.messages).toEqual([LEVER_B_SUCCESS]);
    expect(run.changedFlags).toEqual([LEVER_B]);
    expect(state.flags[LEVER_A]).toBeUndefined();
  });

  it('BSP-19: the matching row sets pantry-row-set and keeps both levers', async () => {
    const table = await loadVerbTable();
    const bundle = booleBundle(booleItems('checkPlate'));
    const state = booleState({
      roomId: ROOM_PANTRY,
      inventory: [CHECK_PLATE_ID],
      flags: { [LEVER_A]: true, [UNRELATED_FLAG]: true },
    });

    const run = runBooleCommand(table, 'use check plate', state, bundle);

    expect(run.messages).toEqual([PLATE_SUCCESS]);
    expect(run.changedFlags).toEqual([PANTRY_ROW]);
    expect(state.flags[LEVER_A]).toBe(true);
    expect(state.flags[LEVER_B]).not.toBe(true);
  });

  it('BSP-20: a wrong row speaks the blocked line and resets both levers', async () => {
    const table = await loadVerbTable();
    const bundle = booleBundle(booleItems('checkPlate'));
    const cases = [
      {
        name: 'both levers set',
        flags: { [LEVER_A]: true, [LEVER_B]: true, [PANTRY_ROW]: true },
        changed: [LEVER_A, LEVER_B],
        pantryRow: true,
      },
      {
        name: 'only lever B set',
        flags: { [LEVER_B]: true },
        // The failure branch writes both levers false: lever B true -> false
        // and lever A absent -> false are both flag changes.
        changed: [LEVER_A, LEVER_B],
        pantryRow: false,
      },
      {
        name: 'neither lever set',
        flags: {},
        changed: [LEVER_A, LEVER_B],
        pantryRow: false,
      },
    ] as const;

    for (const testCase of cases) {
      const state = booleState({
        roomId: ROOM_PANTRY,
        inventory: [CHECK_PLATE_ID],
        flags: { ...testCase.flags },
      });

      const run = runBooleCommand(table, 'use check plate', state, bundle);

      expect(run.messages, testCase.name).toEqual([PLATE_BLOCKED]);
      expect(run.changedFlags, testCase.name).toEqual([...testCase.changed]);
      expect(state.flags[LEVER_A], testCase.name).toBe(false);
      expect(state.flags[LEVER_B], testCase.name).toBe(false);
      expect(state.flags[PANTRY_ROW], testCase.name).toBe(
        testCase.pantryRow ? true : undefined,
      );
    }
  });

  it('BSP-21: the correct candle set sets compound-rows-lit and keeps every candle', async () => {
    const table = await loadVerbTable();
    const bundle = booleBundle(booleItems('checkDial'));
    const state = booleState({
      roomId: ROOM_BOOLE_STUDY,
      inventory: [CHECK_DIAL_ID],
      flags: litCandles([CANDLE_00, CANDLE_01, CANDLE_11]),
    });

    const run = runBooleCommand(table, 'use check dial', state, bundle);

    expect(run.messages).toEqual([DIAL_SUCCESS]);
    expect(run.changedFlags).toEqual([COMPOUND_ROWS]);
    expect(state.flags[CANDLE_10]).toBeUndefined();
    for (const candle of [CANDLE_00, CANDLE_01, CANDLE_11]) {
      expect(state.flags[candle]).toBe(true);
    }
  });

  it('BSP-22: a wrong candle set names the first mismatching row and changes no flag', async () => {
    const table = await loadVerbTable();
    const bundle = booleBundle(booleItems('checkDial'));
    const cases = [
      { name: 'none lit', lit: [], row: '00' },
      { name: '00 only', lit: [CANDLE_00], row: '01' },
      {
        name: '00 and 01',
        lit: [CANDLE_00, CANDLE_01],
        // Row 10 expects its candle unlit and it is unlit, so row 11 is the
        // first mismatch.
        row: '11',
      },
      {
        name: '00, 01 and 10',
        lit: [CANDLE_00, CANDLE_01, CANDLE_10],
        row: '10',
      },
      {
        name: 'all four',
        lit: [CANDLE_00, CANDLE_01, CANDLE_10, CANDLE_11],
        row: '10',
      },
      { name: '00 and 11', lit: [CANDLE_00, CANDLE_11], row: '01' },
    ] as const;

    for (const testCase of cases) {
      const state = booleState({
        roomId: ROOM_BOOLE_STUDY,
        inventory: [CHECK_DIAL_ID],
        flags: litCandles(testCase.lit),
      });

      const run = runBooleCommand(table, 'use check dial', state, bundle);

      expect(run.messages, testCase.name).toEqual([
        DIAL_BLOCKED.replace('{row}', () => testCase.row),
      ]);
      expect(run.changedFlags, testCase.name).toEqual([]);
      expect(run.afterSnapshot, testCase.name).toBe(run.beforeSnapshot);
    }

    // A blocked line without the token is spoken unchanged.
    const plainBundle = booleBundle(booleItems('checkDialPlain'));
    const plain = runBooleCommand(
      table,
      'use check dial',
      booleState({
        roomId: ROOM_BOOLE_STUDY,
        inventory: [CHECK_DIAL_ID],
      }),
      plainBundle,
    );
    expect(plain.messages).toEqual([DIAL_BLOCKED_PLAIN]);
    expect(plain.changedFlags).toEqual([]);
  });
});
