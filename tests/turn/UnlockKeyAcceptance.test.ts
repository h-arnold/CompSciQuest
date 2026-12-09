// UK-12..UK-19: the unlock handler's acceptance of `unlockKeys` rows
// (application-and-ui.md §3.2/§5.2; areas.md §7). Every collaborator is
// injected: the bundle and state come from deterministic in-memory fixtures,
// the verb handler is the canonical registered unlock path and effects are
// inspected directly. Rows use the canonical `UnlockKey` shape declared on
// ItemDefinition, attached to the in-memory target by the shared fixture. No
// authored YAML, real storage, wall clock, Math.random, network or production
// file is used.
import { describe, expect, it } from 'vitest';
import type { UnlockKey } from '../../src/content/ItemDefinition';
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
  UK_OPEN_FLAG,
  UK_TARGET_ID,
  UK_TARGET_NAME,
  UK_UNLOCK_FLAG,
  unlockCommand,
  withUnlockKeys,
} from '../fixtures/unlockKeys';

const FALLBACK = 'You unlock it.';

interface UnlockCase {
  readonly rows: readonly UnlockKey[] | undefined;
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
  const target = withUnlockKeys(
    fixtureItem(UK_TARGET_ID, UK_TARGET_NAME, {
      portable: false,
      ...options.targetExtra,
    }),
    options.rows,
  );
  const bundle = itemsBundle([keyA, keyB, target]);
  const state = sceneState({
    inventory: options.inventory ?? [UK_KEY_A_ID],
    roomInventory: [UK_TARGET_ID],
    ...(options.flags !== undefined && { flags: options.flags }),
  });
  const effects = await handleCommand(
    table,
    unlockCommand(options.keyId ?? UK_KEY_A_ID),
    state,
    bundle,
  );
  return { effects, state };
}

async function applyAll(
  state: GameState,
  effects: readonly Effect[],
): Promise<readonly { readonly type: string }[]> {
  const applier = await loadEffectApplier(state, {
    random: new FakeRandom([0]),
  });
  return effects.flatMap((effect) => applier.apply(effect));
}

describe('unlock-key acceptance (UK-12..UK-19, application-and-ui.md §5.2)', () => {
  it('UK-12: a single matching key sets the unlock flag, applies the row effects and speaks the row text', async () => {
    const rowText = 'The practice cabinet clicks open.';
    const { effects } = await runUnlock({
      rows: [
        {
          itemId: UK_KEY_A_ID,
          text: rowText,
          effects: [{ kind: 'set-flag', flag: 'uk-row-effect', value: true }],
        },
      ],
    });

    const flags = flagEffectsOf(effects);
    expect(flags).toContainEqual({ flag: UK_UNLOCK_FLAG, value: true });
    expect(flags).toContainEqual({ flag: 'uk-row-effect', value: true });
    expect(flags, 'no other flag changes').toHaveLength(2);
    expect(messageTextsOf(effects)).toEqual([rowText]);
  });

  it('UK-13: with several declared keys only the carried matching row applies', async () => {
    const { effects } = await runUnlock({
      keyId: UK_KEY_B_ID,
      inventory: [UK_KEY_B_ID],
      rows: [
        {
          itemId: UK_KEY_A_ID,
          text: 'Key a speaks.',
          effects: [{ kind: 'set-flag', flag: 'uk-key-a-effect', value: true }],
        },
        {
          itemId: UK_KEY_B_ID,
          text: 'Key b speaks.',
          effects: [{ kind: 'set-flag', flag: 'uk-key-b-effect', value: true }],
        },
      ],
    });

    const flags = flagEffectsOf(effects);
    expect(flags).toContainEqual({ flag: UK_UNLOCK_FLAG, value: true });
    expect(flags).toContainEqual({ flag: 'uk-key-b-effect', value: true });
    expect(flags).not.toContainEqual({ flag: 'uk-key-a-effect', value: true });
    expect(
      flags.filter((entry) => entry.flag === UK_UNLOCK_FLAG),
      'the unlock flag is set once',
    ).toHaveLength(1);
    expect(messageTextsOf(effects)).toEqual(['Key b speaks.']);
  });

  it('UK-14: the row text outranks the target unlockText and is the only reply', async () => {
    const { effects } = await runUnlock({
      rows: [{ itemId: UK_KEY_A_ID, text: 'The row speaks first.' }],
      targetExtra: { unlockText: 'The cabinet opens.' },
    });

    expect(messageTextsOf(effects)).toEqual(['The row speaks first.']);
  });

  it('UK-15: without row text the target resolved unlockText is spoken once', async () => {
    const { effects } = await runUnlock({
      rows: [{ itemId: UK_KEY_A_ID }],
      targetExtra: { unlockText: 'The cabinet opens.' },
    });

    expect(messageTextsOf(effects)).toEqual(['The cabinet opens.']);
    expect(messageTextsOf(effects)).not.toContain(FALLBACK);
  });

  it('UK-16: with no row text and no unlockText the exact fallback is spoken', async () => {
    const { effects } = await runUnlock({ rows: [{ itemId: UK_KEY_A_ID }] });

    expect(messageTextsOf(effects)).toEqual([FALLBACK]);
  });

  it('UK-17: the unlock flag is set before the row effects, which keep declared order', async () => {
    const { effects } = await runUnlock({
      rows: [
        {
          itemId: UK_KEY_A_ID,
          effects: [
            { kind: 'set-flag', flag: 'uk-order-a', value: true },
            { kind: 'set-flag', flag: 'uk-order-b', value: true },
          ],
        },
      ],
    });

    expect(flagEffectsOf(effects)).toEqual([
      { flag: UK_UNLOCK_FLAG, value: true },
      { flag: 'uk-order-a', value: true },
      { flag: 'uk-order-b', value: true },
    ]);
    expect(messageTextsOf(effects)).toHaveLength(1);
  });

  it('UK-18: the key is not consumed and no item-moved event is emitted', async () => {
    const { effects, state } = await runUnlock({
      rows: [{ itemId: UK_KEY_A_ID, text: 'The key turns.' }],
    });

    expect(
      effects.filter(
        (effect) =>
          (effect.kind === 'transfer-item' || effect.kind === 'remove-item') &&
          'itemId' in effect &&
          effect.itemId === UK_KEY_A_ID,
      ),
    ).toEqual([]);
    const events = await applyAll(state, effects);
    expect(state.player.inventory).toContain(UK_KEY_A_ID);
    expect(
      events.some((event) => event.type === 'item-moved'),
      'the key must not move',
    ).toBe(false);
    expect(state.flags[UK_UNLOCK_FLAG]).toBe(true);
  });

  it('UK-19: a matching row sets the unlock flag but never the open flag', async () => {
    const { effects, state } = await runUnlock({
      rows: [{ itemId: UK_KEY_A_ID, text: 'The key turns.' }],
      targetExtra: { portable: false },
    });

    await applyAll(state, effects);
    expect(state.flags[UK_UNLOCK_FLAG]).toBe(true);
    expect(state.flags[UK_OPEN_FLAG], 'the lock stays closed').not.toBe(true);
    expect(messageTextsOf(effects).some((text) => /open/iu.test(text))).toBe(
      false,
    );
  });
});
