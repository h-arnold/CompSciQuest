// BSP-23 to BSP-29: the XOR one-course takes and the system-prompt press.
import { describe, expect, it } from 'vitest';
import { loadVerbTable } from '../fixtures/parser';
import {
  booleBundle,
  booleItem,
  booleItems,
  booleState,
  FIXED_USE_REFUSAL,
  GENERIC_TAKE_REFUSAL,
  ownerOf,
  PRESS_ANVIL_ID,
  PRESS_BLOCKED,
  PRESS_HANDLE_ID,
  PRESS_REQUIREMENTS,
  PRESS_SUCCESS,
  PRESS_WARMED,
  pressRequirementFlags,
  PROMPT_PRESS_ID,
  PUDDING_BLOCKED,
  PUDDING_ID,
  ROOM_BACK_STAIRS,
  ROOM_PROMPT_PRESS,
  runBooleCommand,
  SOUP_BLOCKED,
  SOUP_ID,
  SOUP_REFUSAL_TEXT,
  TAKEN,
  XOR_ONE_DISH,
} from '../fixtures/booleProducers';

function trayState(): ReturnType<typeof booleState> {
  return booleState({
    roomId: ROOM_BACK_STAIRS,
    roomInventory: { [ROOM_BACK_STAIRS]: [SOUP_ID, PUDDING_ID] },
  });
}

describe('XOR one-course takes (BSP-23 to BSP-26)', () => {
  it('BSP-23: taking the soup first sets xor-one-dish and transfers only the soup', async () => {
    const table = await loadVerbTable();
    const bundle = booleBundle(booleItems('soup', 'pudding'));
    const state = trayState();

    const run = runBooleCommand(table, 'take soup', state, bundle);

    expect(run.changedFlags).toEqual([XOR_ONE_DISH]);
    expect(run.messages).toEqual([TAKEN]);
    expect(ownerOf(state, SOUP_ID)).toBe('player');
    expect(ownerOf(state, PUDDING_ID)).toBe(ROOM_BACK_STAIRS);
  });

  it('BSP-24: taking the pudding first sets xor-one-dish and transfers only the pudding', async () => {
    const table = await loadVerbTable();
    const bundle = booleBundle(booleItems('soup', 'pudding'));
    const state = trayState();

    const run = runBooleCommand(table, 'take pudding', state, bundle);

    expect(run.changedFlags).toEqual([XOR_ONE_DISH]);
    expect(run.messages).toEqual([TAKEN]);
    expect(ownerOf(state, PUDDING_ID)).toBe('player');
    expect(ownerOf(state, SOUP_ID)).toBe(ROOM_BACK_STAIRS);
  });

  it('BSP-25: a later soup refuses through useText.blocked, then refusalText, then the generic line', async () => {
    const table = await loadVerbTable();
    const variants = [
      {
        name: 'useText.blocked',
        item: booleItem('soup'),
        expected: SOUP_BLOCKED,
      },
      {
        name: 'refusalText',
        item: booleItem('soupRefusal'),
        expected: SOUP_REFUSAL_TEXT,
      },
      {
        name: 'generic take refusal',
        item: booleItem('soupPlain'),
        expected: GENERIC_TAKE_REFUSAL,
      },
    ] as const;

    for (const variant of variants) {
      const bundle = booleBundle([variant.item, booleItem('pudding')]);
      const state = trayState();
      const first = runBooleCommand(table, 'take pudding', state, bundle);
      expect(first.changedFlags, variant.name).toEqual([XOR_ONE_DISH]);

      const later = runBooleCommand(table, 'take soup', state, bundle);

      expect(later.messages, variant.name).toEqual([variant.expected]);
      expect(later.changedFlags, variant.name).toEqual([]);
      expect(later.afterSnapshot, variant.name).toBe(later.beforeSnapshot);
      expect(state.flags[XOR_ONE_DISH], variant.name).toBe(true);
      expect(ownerOf(state, SOUP_ID), variant.name).toBe(ROOM_BACK_STAIRS);
    }
  });

  it('BSP-26: a later pudding refuses with its authored slot and transfers nothing', async () => {
    const table = await loadVerbTable();
    const bundle = booleBundle(booleItems('soup', 'pudding'));
    const state = trayState();
    const first = runBooleCommand(table, 'take soup', state, bundle);
    expect(first.changedFlags).toEqual([XOR_ONE_DISH]);

    const later = runBooleCommand(table, 'take pudding', state, bundle);

    expect(later.messages).toEqual([PUDDING_BLOCKED]);
    expect(later.changedFlags).toEqual([]);
    expect(later.afterSnapshot).toBe(later.beforeSnapshot);
    expect(state.flags[XOR_ONE_DISH]).toBe(true);
    expect(ownerOf(state, PUDDING_ID)).toBe(ROOM_BACK_STAIRS);
  });
});

describe('System-prompt press (BSP-27 to BSP-29)', () => {
  it('BSP-27: every requirement set warms the press and stays set', async () => {
    const table = await loadVerbTable();
    const bundle = booleBundle(booleItems('pressHandle', 'promptPress'));
    const state = booleState({
      roomId: ROOM_PROMPT_PRESS,
      inventory: [PRESS_HANDLE_ID],
      roomInventory: { [ROOM_PROMPT_PRESS]: [PROMPT_PRESS_ID] },
      flags: pressRequirementFlags(),
    });

    const run = runBooleCommand(
      table,
      'use press handle on prompt press',
      state,
      bundle,
    );

    expect(run.changedFlags).toEqual([PRESS_WARMED]);
    expect(run.messages).toEqual([PRESS_SUCCESS]);
    for (const flag of PRESS_REQUIREMENTS) {
      expect(state.flags[flag], flag).toBe(true);
    }
  });

  it('BSP-28: any one missing requirement speaks the blocked line and sets nothing', async () => {
    const table = await loadVerbTable();
    const bundle = booleBundle(booleItems('pressHandle', 'promptPress'));

    for (const missing of PRESS_REQUIREMENTS) {
      const state = booleState({
        roomId: ROOM_PROMPT_PRESS,
        inventory: [PRESS_HANDLE_ID],
        roomInventory: { [ROOM_PROMPT_PRESS]: [PROMPT_PRESS_ID] },
        flags: pressRequirementFlags([missing]),
      });

      const run = runBooleCommand(
        table,
        'use press handle on prompt press',
        state,
        bundle,
      );

      expect(run.messages, missing).toEqual([PRESS_BLOCKED]);
      expect(run.changedFlags, missing).toEqual([]);
      expect(run.afterSnapshot, missing).toBe(run.beforeSnapshot);
      expect(state.flags[PRESS_WARMED], missing).toBeUndefined();
      expect(state.flags[missing], missing).toBeUndefined();
      const others = PRESS_REQUIREMENTS.filter((flag) => flag !== missing);
      for (const other of others) {
        expect(state.flags[other], other).toBe(true);
      }
    }
  });

  it('BSP-29: the handle on another visible target keeps the fixed refusal and sets no flag', async () => {
    const table = await loadVerbTable();
    const bundle = booleBundle(
      booleItems('pressHandle', 'promptPress', 'pressAnvil'),
    );
    const state = booleState({
      roomId: ROOM_PROMPT_PRESS,
      inventory: [PRESS_HANDLE_ID],
      roomInventory: {
        [ROOM_PROMPT_PRESS]: [PROMPT_PRESS_ID, PRESS_ANVIL_ID],
      },
      flags: pressRequirementFlags(),
    });

    const run = runBooleCommand(
      table,
      'use press handle on press anvil',
      state,
      bundle,
    );

    expect(run.messages).toEqual([FIXED_USE_REFUSAL]);
    expect(run.changedFlags).toEqual([]);
    expect(run.afterSnapshot).toBe(run.beforeSnapshot);
    expect(state.flags[PRESS_WARMED]).toBeUndefined();
  });

  it('BSP-32: a bare use of the press handle speaks the fixed refusal and sets no flag', async () => {
    const table = await loadVerbTable();
    const bundle = booleBundle(booleItems('pressHandle', 'promptPress'));
    const cases: readonly {
      readonly name: string;
      readonly missing: readonly string[];
    }[] = [
      { name: 'all requirements set', missing: [] },
      { name: 'one requirement missing', missing: [PRESS_REQUIREMENTS[0]] },
    ];

    for (const variant of cases) {
      const state = booleState({
        roomId: ROOM_PROMPT_PRESS,
        inventory: [PRESS_HANDLE_ID],
        roomInventory: { [ROOM_PROMPT_PRESS]: [PROMPT_PRESS_ID] },
        flags: pressRequirementFlags(variant.missing),
      });

      const run = runBooleCommand(table, 'use press handle', state, bundle);

      expect(run.messages, variant.name).toEqual([FIXED_USE_REFUSAL]);
      expect(run.changedFlags, variant.name).toEqual([]);
      expect(run.afterSnapshot, variant.name).toBe(run.beforeSnapshot);
      expect(state.flags[PRESS_WARMED], variant.name).toBeUndefined();
    }
  });
});
