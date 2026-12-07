// BSP-12 to BSP-16: the four operator portraits and the wrong-frame pin.
import { describe, expect, it } from 'vitest';
import { loadVerbTable } from '../fixtures/parser';
import {
  AND_FRAME_ID,
  AND_PORTRAIT_ID,
  booleBundle,
  booleItems,
  booleState,
  type BooleItemKey,
  GENERIC_PUT,
  NOT_FRAME_ID,
  NOT_PORTRAIT_ID,
  OR_FRAME_ID,
  OR_PORTRAIT_ID,
  ownerOf,
  PORTRAIT_AND,
  PORTRAIT_AND_SUCCESS,
  PORTRAIT_NOT,
  PORTRAIT_NOT_SUCCESS,
  PORTRAIT_OR,
  PORTRAIT_OR_SUCCESS,
  PORTRAIT_XOR,
  PORTRAIT_XOR_SUCCESS,
  ROOM_BACK_STAIRS,
  ROOM_SERVANTS_HALL,
  runBooleCommand,
  UNRELATED_FLAG,
  XOR_FRAME_ID,
  XOR_PORTRAIT_ID,
} from '../fixtures/booleProducers';

interface PortraitCase {
  readonly id: string;
  readonly raw: string;
  readonly portrait: BooleItemKey;
  readonly frame: BooleItemKey;
  readonly portraitId: string;
  readonly frameId: string;
  readonly roomId: string;
  readonly flag: string;
  readonly reply: string;
}

const PORTRAIT_CASES: readonly PortraitCase[] = [
  {
    id: 'BSP-12',
    raw: 'put and portrait in and frame',
    portrait: 'andPortrait',
    frame: 'andFrame',
    portraitId: AND_PORTRAIT_ID,
    frameId: AND_FRAME_ID,
    roomId: ROOM_SERVANTS_HALL,
    flag: PORTRAIT_AND,
    reply: PORTRAIT_AND_SUCCESS,
  },
  {
    id: 'BSP-13',
    raw: 'put or portrait in or frame',
    portrait: 'orPortrait',
    frame: 'orFrame',
    portraitId: OR_PORTRAIT_ID,
    frameId: OR_FRAME_ID,
    roomId: ROOM_SERVANTS_HALL,
    flag: PORTRAIT_OR,
    reply: PORTRAIT_OR_SUCCESS,
  },
  {
    id: 'BSP-14',
    raw: 'put xor portrait in xor frame',
    portrait: 'xorPortrait',
    frame: 'xorFrame',
    portraitId: XOR_PORTRAIT_ID,
    frameId: XOR_FRAME_ID,
    roomId: ROOM_BACK_STAIRS,
    flag: PORTRAIT_XOR,
    reply: PORTRAIT_XOR_SUCCESS,
  },
  {
    id: 'BSP-15',
    raw: 'put not portrait in not frame',
    portrait: 'notPortrait',
    frame: 'notFrame',
    portraitId: NOT_PORTRAIT_ID,
    frameId: NOT_FRAME_ID,
    roomId: ROOM_BACK_STAIRS,
    flag: PORTRAIT_NOT,
    reply: PORTRAIT_NOT_SUCCESS,
  },
];

describe('Boole portrait producers (BSP-12 to BSP-16)', () => {
  for (const testCase of PORTRAIT_CASES) {
    it(`${testCase.id}: hangs the portrait under its column and sets only ${testCase.flag}`, async () => {
      const table = await loadVerbTable();
      const bundle = booleBundle(booleItems(testCase.portrait, testCase.frame));
      const state = booleState({
        roomId: testCase.roomId,
        inventory: [testCase.portraitId],
        roomInventory: { [testCase.roomId]: [testCase.frameId] },
        flags: { [UNRELATED_FLAG]: true },
      });

      const run = runBooleCommand(table, testCase.raw, state, bundle);

      expect(run.changedFlags).toEqual([testCase.flag]);
      expect(run.messages).toEqual([testCase.reply]);
      // The matched put owner rule sends the portrait to the room.
      expect(ownerOf(state, testCase.portraitId)).toBe(testCase.roomId);
      expect(ownerOf(state, testCase.frameId)).toBe(testCase.roomId);
    });
  }

  it('BSP-16: a portrait put into the wrong frame transfers and speaks the generic line with no portrait flag', async () => {
    const table = await loadVerbTable();
    const bundle = booleBundle(booleItems('andPortrait', 'orFrame'));
    const state = booleState({
      roomId: ROOM_SERVANTS_HALL,
      inventory: [AND_PORTRAIT_ID],
      roomInventory: { [ROOM_SERVANTS_HALL]: [OR_FRAME_ID] },
    });

    const run = runBooleCommand(
      table,
      'put and portrait in or frame',
      state,
      bundle,
    );

    expect(run.changedFlags).toEqual([]);
    expect(run.messages).toEqual([GENERIC_PUT]);
    expect(state.flags[PORTRAIT_AND]).toBeUndefined();
    // Current unmatched put path: the portrait moves to the named frame owner.
    expect(ownerOf(state, AND_PORTRAIT_ID)).toBe(OR_FRAME_ID);
  });
});
