// UL-21..UL-27: the unlock handler under the unified `unlocked:<id>` flag and
// the `unlockedBy` key list (unified-locking §2.2/§3; application-and-ui.md
// §5.1/§5.2). Every collaborator is injected: the bundle and state come from
// deterministic in-memory fixtures, the verb handler is the canonical
// registered unlock path and effects are inspected directly. No authored YAML,
// real storage, wall clock, Math.random, network or production file is used.
import { describe, expect, it } from 'vitest';
import type { Effect } from '../../src/core/effects/Effect';
import type { GameState } from '../../src/core/GameState';
import { loadVerbTable } from '../fixtures/parser';
import { FakeRandom, loadEffectApplier } from '../fixtures/persistence';
import {
  flagEffectsOf,
  fixtureItem,
  handleCommand,
  itemsBundle,
  messageTextsOf,
  sceneState,
  UK_KEY_A_ID,
  UK_KEY_A_NAME,
  UK_KEY_B_ID,
  UK_KEY_B_NAME,
  UK_KEY_C_ID,
  UK_KEY_C_NAME,
  UK_OPEN_FLAG,
  UK_TARGET_ID,
  UK_TARGET_NAME,
  UK_UNLOCK_FLAG,
  makeUnlockCommand,
  withFields,
  withUnlockedBy,
} from '../fixtures/unlockedBy';

const FALLBACK = 'You unlock it.';
const ALREADY = 'It is already unlocked.';

interface UnlockCase {
  readonly keys: readonly string[] | undefined;
  readonly targetExtra?: Record<string, unknown>;
  readonly inventory?: readonly string[];
  readonly keyId?: string;
  readonly flags?: Readonly<Record<string, boolean>>;
}

interface UnlockResult {
  readonly effects: readonly Effect[];
  readonly state: GameState;
}

async function runUnlock(options: UnlockCase): Promise<UnlockResult> {
  const table = await loadVerbTable();
  const keyA = fixtureItem(UK_KEY_A_ID, UK_KEY_A_NAME);
  const keyB = fixtureItem(UK_KEY_B_ID, UK_KEY_B_NAME);
  const keyC = fixtureItem(UK_KEY_C_ID, UK_KEY_C_NAME);
  const target = withUnlockedBy(
    withFields(
      fixtureItem(UK_TARGET_ID, UK_TARGET_NAME, {
        portable: false,
        ...options.targetExtra,
      }),
      { fixture: 'container' },
    ),
    options.keys,
  );
  const bundle = itemsBundle([keyA, keyB, keyC, target]);
  const state = sceneState({
    inventory: options.inventory ?? [UK_KEY_A_ID],
    roomInventory: [UK_TARGET_ID],
    ...(options.flags !== undefined && { flags: options.flags }),
  });
  const effects = await handleCommand(
    table,
    makeUnlockCommand(options.keyId ?? UK_KEY_A_ID),
    state,
    bundle,
  );
  return { effects, state };
}

async function applyAll(
  state: GameState,
  effects: readonly Effect[],
): Promise<void> {
  const applier = await loadEffectApplier(state, {
    random: new FakeRandom([0]),
  });
  for (const effect of effects) applier.apply(effect);
}

function snapshot(state: GameState): string {
  return JSON.stringify({
    flags: state.flags,
    inventory: state.player.inventory,
    rooms: state.rooms,
  });
}

describe('unlockedBy unlock handler (UL-21..UL-27)', () => {
  it('UL-21: unlock sets unlocked:<target> and never open:<target>', async () => {
    const { effects, state } = await runUnlock({ keys: undefined });

    await applyAll(state, effects);

    expect(state.flags[UK_UNLOCK_FLAG]).toBe(true);
    expect(state.flags[UK_OPEN_FLAG], 'unlock must not open').toBeUndefined();
    expect(
      flagEffectsOf(effects).every((entry) => !entry.flag.startsWith('open:')),
    ).toBe(true);
  });

  it('UL-22: an already-unlocked target speaks the fixed line and writes no flag', async () => {
    const { effects, state } = await runUnlock({
      keys: [UK_KEY_A_ID],
      flags: { [UK_UNLOCK_FLAG]: true },
    });
    const before = snapshot(state);

    expect(messageTextsOf(effects)).toEqual([ALREADY]);
    expect(flagEffectsOf(effects)).toEqual([]);
    await applyAll(state, effects);
    expect(snapshot(state)).toBe(before);
  });

  it('UL-23: a listed carried key sets unlocked, speaks the target unlockText, keeps the key and does not open', async () => {
    const unlockText = 'The practice cabinet clicks open.';
    const { effects, state } = await runUnlock({
      keys: [UK_KEY_A_ID],
      targetExtra: { unlockText },
    });

    expect(flagEffectsOf(effects)).toEqual([
      { flag: UK_UNLOCK_FLAG, value: true },
    ]);
    expect(messageTextsOf(effects)).toEqual([unlockText]);

    await applyAll(state, effects);
    expect(state.flags[UK_UNLOCK_FLAG]).toBe(true);
    expect(
      state.flags[UK_OPEN_FLAG],
      'the fixture stays closed',
    ).toBeUndefined();
    expect(state.player.inventory).toContain(UK_KEY_A_ID);
  });

  it('UL-24: a non-matching carried key names the declared keys and changes nothing', async () => {
    const { effects, state } = await runUnlock({
      keys: [UK_KEY_A_ID, UK_KEY_B_ID],
      inventory: [UK_KEY_C_ID],
      keyId: UK_KEY_C_ID,
    });
    const before = snapshot(state);
    const messages = messageTextsOf(effects);

    expect(messages).toHaveLength(1);
    const line = (messages[0] ?? '').toLowerCase();
    expect(
      line.includes(UK_KEY_A_NAME.toLowerCase()) ||
        line.includes(UK_KEY_B_NAME.toLowerCase()),
      `the line must name a declared key: '${line}'`,
    ).toBe(true);
    expect(line).not.toContain(UK_KEY_C_NAME.toLowerCase());
    expect(flagEffectsOf(effects)).toEqual([]);
    await applyAll(state, effects);
    expect(snapshot(state)).toBe(before);
  });

  it('UL-25: unlockedBy: [] accepts no key and sets no flag', async () => {
    const { effects, state } = await runUnlock({ keys: [] });
    const before = snapshot(state);
    const messages = messageTextsOf(effects);

    expect(messages).toHaveLength(1);
    expect(messages[0] ?? '').toMatch(/no lock/iu);
    expect(flagEffectsOf(effects)).toEqual([]);
    await applyAll(state, effects);
    expect(snapshot(state)).toBe(before);
  });

  it('UL-26: with unlockedBy absent any carried item keeps the generic unlock path', async () => {
    const authored = await runUnlock({
      keys: undefined,
      targetExtra: { unlockText: 'The cabinet opens.' },
    });
    expect(messageTextsOf(authored.effects)).toEqual(['The cabinet opens.']);
    expect(flagEffectsOf(authored.effects)).toEqual([
      { flag: UK_UNLOCK_FLAG, value: true },
    ]);

    const plain = await runUnlock({ keys: undefined });
    expect(messageTextsOf(plain.effects)).toEqual([FALLBACK]);
    expect(flagEffectsOf(plain.effects)).toEqual([
      { flag: UK_UNLOCK_FLAG, value: true },
    ]);
  });

  it('UL-27: the key-carried refusal runs before unlockedBy; an uncarried matching key changes nothing', async () => {
    const { effects, state } = await runUnlock({
      keys: [UK_KEY_A_ID],
      inventory: [],
      flags: {},
    });
    const before = snapshot(state);
    const messages = messageTextsOf(effects);

    expect(messages).toHaveLength(1);
    expect(messages[0] ?? '').toContain(UK_KEY_A_NAME);
    expect(messages[0] ?? '').toContain(UK_TARGET_NAME);
    expect(messages[0] ?? '').not.toMatch(/only turns for/iu);
    expect(flagEffectsOf(effects)).toEqual([]);
    await applyAll(state, effects);
    expect(snapshot(state)).toBe(before);
  });
});

describe('unlockedBy handler no-throw guards', () => {
  it('an undeclared key, an undeclared target and an empty key ID answer without setting a flag', async () => {
    const cases = [
      {
        label: 'undeclared key',
        options: { itemId: 'item-fixture-undeclared' },
      },
      {
        label: 'undeclared target',
        options: { targetId: 'item-fixture-nowhere' },
      },
      { label: 'empty key ID', options: { itemId: '' } },
    ] as const;
    const problems: string[] = [];
    for (const entry of cases) {
      try {
        const table = await loadVerbTable();
        const bundle = itemsBundle([
          fixtureItem(UK_KEY_A_ID, UK_KEY_A_NAME),
          withFields(fixtureItem(UK_TARGET_ID, UK_TARGET_NAME), {
            fixture: 'container',
          }),
        ]);
        const state = sceneState({
          inventory: [UK_KEY_A_ID],
          roomInventory: [UK_TARGET_ID],
        });
        const effects = await handleCommand(
          table,
          makeUnlockCommand(
            'itemId' in entry.options ? entry.options.itemId : UK_KEY_A_ID,
            'targetId' in entry.options ? entry.options.targetId : UK_TARGET_ID,
          ),
          state,
          bundle,
        );
        if (flagEffectsOf(effects).length > 0) {
          problems.push(`${entry.label}: set a flag`);
        }
        if (effects.every((effect) => effect.kind !== 'message')) {
          problems.push(`${entry.label}: no message`);
        }
      } catch (error: unknown) {
        problems.push(`${entry.label}: threw ${String(error)}`);
      }
    }
    expect(problems).toEqual([]);
  });
});
