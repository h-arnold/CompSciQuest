// BSP-07 to BSP-11: the AND, OR and NOT trial producers. Every case drives
// the real verb table and handler through an in-memory bundle and state.
import { describe, expect, it } from 'vitest';
import { loadVerbTable } from '../fixtures/parser';
import {
  AND_LEFT,
  AND_RIGHT,
  booleBundle,
  booleItems,
  booleState,
  type BooleItemKey,
  LEFT_BELL_ID,
  LEFT_BELL_SUCCESS,
  LEFT_BURNER_ID,
  NOT_SIGN,
  OR_BURNER,
  OR_BURNER_SUCCESS,
  RIGHT_BURNER_ID,
  RIGHT_BELL_ID,
  RIGHT_BELL_SUCCESS,
  ROOM_BACK_STAIRS,
  ROOM_SERVANTS_HALL,
  runBooleCommand,
  SIGN_ID,
  SIGN_SUCCESS,
  UNRELATED_FLAG,
} from '../fixtures/booleProducers';

interface SimpleUseCase {
  readonly id: string;
  readonly raw: string;
  readonly item: BooleItemKey;
  readonly itemId: string;
  readonly roomId: string;
  readonly flag: string;
  readonly reply: string;
}

const SIMPLE_USE_CASES: readonly SimpleUseCase[] = [
  {
    id: 'BSP-07',
    raw: 'use left bell cord',
    item: 'leftBell',
    itemId: LEFT_BELL_ID,
    roomId: ROOM_SERVANTS_HALL,
    flag: AND_LEFT,
    reply: LEFT_BELL_SUCCESS,
  },
  {
    id: 'BSP-08',
    raw: 'use right bell cord',
    item: 'rightBell',
    itemId: RIGHT_BELL_ID,
    roomId: ROOM_SERVANTS_HALL,
    flag: AND_RIGHT,
    reply: RIGHT_BELL_SUCCESS,
  },
  {
    id: 'BSP-09',
    raw: 'use left burner',
    item: 'leftBurner',
    itemId: LEFT_BURNER_ID,
    roomId: ROOM_SERVANTS_HALL,
    flag: OR_BURNER,
    reply: OR_BURNER_SUCCESS,
  },
  {
    id: 'BSP-11',
    raw: 'use the sign',
    item: 'sign',
    itemId: SIGN_ID,
    roomId: ROOM_BACK_STAIRS,
    flag: NOT_SIGN,
    reply: SIGN_SUCCESS,
  },
];

describe('Boole trial producers (BSP-07 to BSP-11)', () => {
  for (const testCase of SIMPLE_USE_CASES) {
    it(`${testCase.id}: sets only ${testCase.flag} and speaks the authored success`, async () => {
      const table = await loadVerbTable();
      const bundle = booleBundle(booleItems(testCase.item));
      const state = booleState({
        roomId: testCase.roomId,
        inventory: [testCase.itemId],
        flags: { [UNRELATED_FLAG]: true },
      });

      const run = runBooleCommand(table, testCase.raw, state, bundle);

      expect(run.messages).toEqual([testCase.reply]);
      expect(run.changedFlags).toEqual([testCase.flag]);
      expect(run.flagEvents).toEqual([{ flag: testCase.flag, value: true }]);
    });
  }

  it('BSP-10: the right burner after the left re-applies or-burner-lit and changes no other flag', async () => {
    const table = await loadVerbTable();
    const bundle = booleBundle(booleItems('rightBurner'));
    const state = booleState({
      roomId: ROOM_SERVANTS_HALL,
      inventory: [RIGHT_BURNER_ID],
      flags: { [OR_BURNER]: true, [UNRELATED_FLAG]: true },
    });

    const run = runBooleCommand(table, 'use right burner', state, bundle);

    expect(run.messages).toEqual([OR_BURNER_SUCCESS]);
    // One OR flag only: the second burner re-applies the same true value.
    expect(run.flagEvents).toEqual([{ flag: OR_BURNER, value: true }]);
    expect(run.changedFlags).toEqual([]);
  });
});
