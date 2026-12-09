// UK-32..UK-34: q-ao-02 preservation across the unlock/open/use verbs
// (application-and-ui.md §5.1/§5.2). Unlock turns the lock, open moves the
// door, and use never becomes the lock. Every collaborator is injected through
// deterministic in-memory fixtures; the target carries the canonical
// `ItemDefinition.unlockKeys` rows attached by the shared fixture.
import { describe, expect, it } from 'vitest';
import type { Command } from '../../src/core/commands/Command';
import type { Effect } from '../../src/core/effects/Effect';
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
  UK_OPEN_FLAG,
  UK_TARGET_ID,
  UK_TARGET_NAME,
  UK_UNLOCK_FLAG,
  unlockCommand,
  withUnlockKeys,
} from '../fixtures/unlockKeys';

const ROW_TEXT = 'The practice key turns the lock.';

function lockBundle() {
  const target = withUnlockKeys(
    fixtureItem(UK_TARGET_ID, UK_TARGET_NAME, { portable: false }),
    [{ itemId: UK_KEY_A_ID, text: ROW_TEXT }],
  );
  return itemsBundle([fixtureItem(UK_KEY_A_ID, UK_KEY_A_NAME), target]);
}

function lockState() {
  return sceneState({
    inventory: [UK_KEY_A_ID],
    roomInventory: [UK_TARGET_ID],
    flags: { [UK_OPEN_FLAG]: false },
  });
}

async function run(
  command: Command,
  state: ReturnType<typeof lockState>,
): Promise<readonly Effect[]> {
  const table = await loadVerbTable();
  return handleCommand(table, command, state, lockBundle());
}

async function applyAll(
  state: ReturnType<typeof lockState>,
  effects: readonly Effect[],
): Promise<void> {
  const applier = await loadEffectApplier(state, {
    random: new FakeRandom([0]),
  });
  for (const effect of effects) applier.apply(effect);
}

describe('unlock/open/use verb separation (UK-32..UK-34, application-and-ui.md §5.1)', () => {
  it('UK-32: a successful unlock leaves the target closed and a later open emits its own success', async () => {
    const state = lockState();
    const unlockEffects = await run(unlockCommand(UK_KEY_A_ID), state);
    await applyAll(state, unlockEffects);

    expect(state.flags[UK_UNLOCK_FLAG]).toBe(true);
    expect(state.flags[UK_OPEN_FLAG], 'unlock must not open').not.toBe(true);

    const openEffects = await run(
      { kind: 'open', targetId: UK_TARGET_ID },
      state,
    );
    expect(flagEffectsOf(openEffects)).toEqual([
      { flag: UK_OPEN_FLAG, value: true },
    ]);
    expect(messageTextsOf(openEffects)).toHaveLength(1);
  });

  it('UK-33: open never sets the unlock flag, and after an unlock it sets only the open flag', async () => {
    const state = lockState();
    const openAlone = await run(
      { kind: 'open', targetId: UK_TARGET_ID },
      state,
    );

    expect(messageTextsOf(openAlone)).toEqual(['It is locked.']);
    expect(flagEffectsOf(openAlone)).toEqual([]);
    expect(state.flags[UK_UNLOCK_FLAG]).toBeUndefined();

    await applyAll(state, await run(unlockCommand(UK_KEY_A_ID), state));
    const openAfter = await run(
      { kind: 'open', targetId: UK_TARGET_ID },
      state,
    );
    expect(flagEffectsOf(openAfter)).toEqual([
      { flag: UK_OPEN_FLAG, value: true },
    ]);
    expect(messageTextsOf(openAfter)).not.toContain(ROW_TEXT);
  });

  it('UK-34: use on the same key and target never turns the lock', async () => {
    const state = lockState();
    const effects = await run(
      { kind: 'use', itemId: UK_KEY_A_ID, targetId: UK_TARGET_ID },
      state,
    );

    expect(flagEffectsOf(effects)).not.toContainEqual({
      flag: UK_UNLOCK_FLAG,
      value: true,
    });
    expect(messageTextsOf(effects)).not.toContain(ROW_TEXT);
    await applyAll(state, effects);
    expect(state.flags[UK_UNLOCK_FLAG]).toBeUndefined();
  });
});
