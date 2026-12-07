// BSP-01 to BSP-06: each Boole producer family fires only in its named room.
// Every case drives the real verb table and handler through an in-memory
// bundle and state; no authored YAML, storage, clock or randomness is used.
import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import type { Command } from '../../src/core/commands/Command';
import { loadVerbTable } from '../fixtures/parser';
import {
  AND_FRAME_ID,
  AND_PORTRAIT_ID,
  booleBundle,
  booleItem,
  booleItems,
  booleState,
  CHECK_DIAL_ID,
  CHECK_PLATE_ID,
  COMPOUND_ROWS,
  CANDLE_00,
  CANDLE_01,
  CANDLE_11,
  DIAL_SUCCESS,
  FIXED_USE_REFUSAL,
  LEFT_BELL_ID,
  LEFT_BELL_SUCCESS,
  LEVER_A,
  LEVER_A_ID,
  LEVER_A_SUCCESS,
  LEVER_B_ID,
  LEVER_B_SUCCESS,
  litCandles,
  OR_BURNER_SUCCESS,
  ownerOf,
  PLATE_SUCCESS,
  PRESS_HANDLE_ID,
  PRESS_REQUIREMENTS,
  PRESS_WARMED,
  pressRequirementFlags,
  PROMPT_PRESS_ID,
  RIGHT_BURNER_ID,
  ROOM_ENTRANCE_HALL,
  ROOM_PROMPT_PRESS,
  ROOM_SERVANTS_HALL,
  runBooleCommand,
  runResolvedCommand,
  SIGN_ID,
} from '../fixtures/booleProducers';

describe('Boole producers are room-scoped (BSP-01 to BSP-06)', () => {
  it('BSP-01: an out-of-room bare use speaks the §5.2 fallback and sets no producer flag', async () => {
    const table = await loadVerbTable();
    const bundle = booleBundle(booleItems('leftBell', 'rightBurner', 'sign'));
    const carried = booleState({
      roomId: ROOM_ENTRANCE_HALL,
      inventory: [LEFT_BELL_ID, RIGHT_BURNER_ID, SIGN_ID],
    });

    const bell = runBooleCommand(table, 'use left bell cord', carried, bundle);
    expect(bell.messages).toEqual([LEFT_BELL_SUCCESS]);
    expect(bell.changedFlags).toEqual([]);
    expect(bell.afterSnapshot).toBe(bell.beforeSnapshot);

    const burner = runBooleCommand(
      table,
      'use right burner',
      booleState({
        roomId: ROOM_ENTRANCE_HALL,
        inventory: [LEFT_BELL_ID, RIGHT_BURNER_ID, SIGN_ID],
      }),
      bundle,
    );
    expect(burner.messages).toEqual([OR_BURNER_SUCCESS]);
    expect(burner.changedFlags).toEqual([]);
    expect(burner.afterSnapshot).toBe(burner.beforeSnapshot);

    // The card may or may not declare useText: without it the handler's fixed
    // refusal answers instead of the success slot.
    const plainBundle = booleBundle([booleItem('signPlain')]);
    const plain = runBooleCommand(
      table,
      'use the sign',
      booleState({
        roomId: ROOM_ENTRANCE_HALL,
        inventory: [SIGN_ID],
      }),
      plainBundle,
    );
    expect(plain.messages).toEqual([FIXED_USE_REFUSAL]);
    expect(plain.changedFlags).toEqual([]);
    expect(plain.afterSnapshot).toBe(plain.beforeSnapshot);
  });

  it('BSP-02: a portrait put into a frame from another room refuses and transfers nothing', async () => {
    const table = await loadVerbTable();
    const bundle = booleBundle(booleItems('andPortrait', 'andFrame'));
    const state = booleState({
      roomId: ROOM_ENTRANCE_HALL,
      inventory: [AND_PORTRAIT_ID],
      roomInventory: { [ROOM_SERVANTS_HALL]: [AND_FRAME_ID] },
    });

    // The name resolver only names visible objects, so the player path cannot
    // build the put; the handler's documented visibility branch is driven
    // directly with the canonical command shape.
    expect(
      resolveGameCommand('put and portrait in and frame', state, bundle).kind,
    ).toBe('unknown');
    const command: Command = {
      kind: 'put',
      itemId: AND_PORTRAIT_ID,
      targetId: AND_FRAME_ID,
    };
    const run = runResolvedCommand(table, command, state, bundle);

    expect(run.messages).toEqual(['You cannot see that here.']);
    expect(run.changedFlags).toEqual([]);
    expect(run.afterSnapshot).toBe(run.beforeSnapshot);
    expect(ownerOf(state, AND_PORTRAIT_ID)).toBe('player');
    expect(ownerOf(state, AND_FRAME_ID)).toBe(ROOM_SERVANTS_HALL);
  });

  it('BSP-03: using a pantry lever outside the pantry answers the fallback and sets no lever flag', async () => {
    const table = await loadVerbTable();
    const bundle = booleBundle(booleItems('leverA', 'leverB'));
    const cases = [
      { raw: 'use lever A', reply: LEVER_A_SUCCESS },
      { raw: 'use lever B', reply: LEVER_B_SUCCESS },
    ];

    for (const testCase of cases) {
      const run = runBooleCommand(
        table,
        testCase.raw,
        booleState({
          roomId: ROOM_ENTRANCE_HALL,
          inventory: [LEVER_A_ID, LEVER_B_ID],
        }),
        bundle,
      );
      expect(run.messages).toEqual([testCase.reply]);
      expect(run.changedFlags).toEqual([]);
      expect(run.afterSnapshot).toBe(run.beforeSnapshot);
    }
  });

  it('BSP-04: checking the plate outside the pantry runs no failure reset', async () => {
    const table = await loadVerbTable();
    const bundle = booleBundle(booleItems('checkPlate'));
    const state = booleState({
      roomId: ROOM_ENTRANCE_HALL,
      inventory: [CHECK_PLATE_ID],
      flags: { [LEVER_A]: true },
    });

    const run = runBooleCommand(table, 'use check plate', state, bundle);

    expect(run.messages).toEqual([PLATE_SUCCESS]);
    expect(run.changedFlags).toEqual([]);
    // The pantry failure branch resets both levers; outside the room it must not run.
    expect(state.flags[LEVER_A]).toBe(true);
    expect(run.afterSnapshot).toBe(run.beforeSnapshot);
  });

  it('BSP-05: checking the dial outside the study speaks no wrong-row line and changes no candle', async () => {
    const table = await loadVerbTable();
    const bundle = booleBundle(booleItems('checkDial'));
    const state = booleState({
      roomId: ROOM_ENTRANCE_HALL,
      inventory: [CHECK_DIAL_ID],
      flags: {
        ...litCandles([CANDLE_00, CANDLE_01, CANDLE_11]),
        [COMPOUND_ROWS]: true,
      },
    });

    const run = runBooleCommand(table, 'use check dial', state, bundle);

    expect(run.messages).toEqual([DIAL_SUCCESS]);
    expect(run.changedFlags).toEqual([]);
    expect(run.afterSnapshot).toBe(run.beforeSnapshot);
  });

  it('BSP-06: the press handle outside room-prompt-press cannot warm the press', async () => {
    const table = await loadVerbTable();
    const bundle = booleBundle(booleItems('pressHandle', 'promptPress'));

    // Target not visible: the resolver pre-empts with unknown, so the handler's
    // visibility branch is driven directly with the canonical command.
    const hiddenState = booleState({
      roomId: ROOM_ENTRANCE_HALL,
      inventory: [PRESS_HANDLE_ID],
      flags: pressRequirementFlags(),
      roomInventory: { [ROOM_PROMPT_PRESS]: [PROMPT_PRESS_ID] },
    });
    expect(
      resolveGameCommand(
        'use press handle on prompt press',
        hiddenState,
        bundle,
      ).kind,
    ).toBe('unknown');
    const hidden = runResolvedCommand(
      table,
      { kind: 'use', itemId: PRESS_HANDLE_ID, targetId: PROMPT_PRESS_ID },
      hiddenState,
      bundle,
    );
    expect(hidden.messages).toEqual(['You cannot see that here.']);
    expect(hidden.changedFlags).toEqual([]);
    expect(hidden.afterSnapshot).toBe(hidden.beforeSnapshot);
    expect(hiddenState.flags[PRESS_WARMED]).toBeUndefined();
    for (const flag of PRESS_REQUIREMENTS) {
      expect(hiddenState.flags[flag]).toBe(true);
    }

    // Target visible but in the wrong room: the room-scoped row contributes
    // nothing and the handler's fixed refusal answers.
    const wrongRoomState = booleState({
      roomId: ROOM_ENTRANCE_HALL,
      inventory: [PRESS_HANDLE_ID],
      flags: pressRequirementFlags(),
      roomInventory: { [ROOM_ENTRANCE_HALL]: [PROMPT_PRESS_ID] },
    });
    const wrongRoom = runBooleCommand(
      table,
      'use press handle on prompt press',
      wrongRoomState,
      bundle,
    );
    expect(wrongRoom.messages).toEqual([FIXED_USE_REFUSAL]);
    expect(wrongRoom.changedFlags).toEqual([]);
    expect(wrongRoom.afterSnapshot).toBe(wrongRoom.beforeSnapshot);
    expect(wrongRoomState.flags[PRESS_WARMED]).toBeUndefined();
  });
});
