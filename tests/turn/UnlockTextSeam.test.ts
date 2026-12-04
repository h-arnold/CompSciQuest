// Red-first acceptance for the per-item unlock-text seam (slice
// unlock-text-seam, UTS-01 and UTS-02). The seam reads the authored field from
// the TARGET item (command.targetId), never from the key item. Every
// collaborator is injected: the bundle, state and command come from the
// deterministic ward fixtures plus one local variant built with the cast
// precedent, the verb handler is the canonical unlock path resolved through
// resolveGameCommand, and effects are inspected directly. No authored YAML,
// real storage, wall clock, Math.random, network or production file is used.

import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import type { Command } from '../../src/core/commands/Command';
import type { Effect } from '../../src/core/effects/Effect';
import type { GameState } from '../../src/core/GameState';
import type { TurnContext } from '../../src/core/TurnContext';
import { loadVerbTable, type VerbTableLike } from '../fixtures/parser';
import { catalogueOf } from '../fixtures/persistence';
import {
  messageTexts,
  stateSnapshot,
  W7_CABINET_ID,
  W7_KEY_ID,
  W7_UNLOCK_COMMAND,
  w7UnlockBundle,
  w7UnlockContext,
  w7UnlockState,
} from '../fixtures/wardW7Infrastructure';

// The authored string the seam must emit verbatim in place of the fixed line.
const AUTHORED_UNLOCK_TEXT =
  'The cabinet door swings open onto a tray of tags.';
// Pinned once: the additive-only fallback line that W7UN-02, W7UN-03 and
// WR2-B2 pin byte-exactly and that must keep passing unchanged.
const FALLBACK = 'You unlock it.';
const UNLOCK_FLAG = `container-unlocked:${W7_CABINET_ID}`;
const UNLOCK_PHRASE = 'unlock practice key practice cabinet';

// Build the variant bundle locally: ItemDefinition does not declare
// `unlockText` yet, so the field is attached through the established cast
// precedent (TargetedUseFlags.test.ts) instead of a type error.
function cabinetWithUnlockText(unlockText: string): ItemDefinition {
  const cabinet = w7UnlockBundle().items.getById(W7_CABINET_ID);
  if (cabinet === undefined) {
    throw new Error('The ward fixture must contain the practice cabinet.');
  }
  const candidate: unknown = { ...cabinet, unlockText };
  return candidate as ItemDefinition;
}

function w7UnlockTextBundle(unlockText: string): ContentBundle {
  const base = w7UnlockBundle();
  const key = base.items.getById(W7_KEY_ID);
  if (key === undefined) {
    throw new Error('The ward fixture must contain the practice key.');
  }
  return {
    ...base,
    items: catalogueOf([key, cabinetWithUnlockText(unlockText)]),
  };
}

// Harness for the one canonical unlock phrase both rows exercise.
function handleRaw(
  table: VerbTableLike,
  state: GameState,
  bundle: ContentBundle,
): readonly Effect[] {
  const command: Command = resolveGameCommand(UNLOCK_PHRASE, state, bundle);
  // Harness guard: the variant bundle must resolve to the canonical
  // key-plus-target unlock, so a red failure below is the seam, not the parser.
  expect(
    command,
    `'${UNLOCK_PHRASE}' must resolve to the canonical unlock command`,
  ).toEqual(W7_UNLOCK_COMMAND);
  const context: TurnContext = { ...w7UnlockContext(state), command, bundle };
  const handler = table.getCommandHandler(command);
  expect(
    handler,
    `the command resolved from '${UNLOCK_PHRASE}' must have a verb handler`,
  ).toBeTypeOf('function');
  return handler?.(command, context) ?? [];
}

describe('unlock text seam — target-side field (application-and-ui.md §5.2; content-toolchain.md §2)', () => {
  it('UTS-01: an authored unlockText on the target replaces the fixed success line and still sets only the unlock flag', async () => {
    const table = await loadVerbTable();
    const state = w7UnlockState(true);
    const before = stateSnapshot(state);

    const effects = handleRaw(
      table,
      state,
      w7UnlockTextBundle(AUTHORED_UNLOCK_TEXT),
    );

    expect(messageTexts(effects)).toEqual([AUTHORED_UNLOCK_TEXT]);
    expect(messageTexts(effects)).not.toContain(FALLBACK);
    expect(effects.filter((effect) => effect.kind === 'set-flag')).toEqual([
      { kind: 'set-flag', flag: UNLOCK_FLAG, value: true },
    ]);
    expect(stateSnapshot(state)).toBe(before);
  });

  it('UTS-02: without unlockText the success line stays byte-identical to "You unlock it."', async () => {
    const table = await loadVerbTable();
    const state = w7UnlockState(true);
    const before = stateSnapshot(state);

    const effects = handleRaw(table, state, w7UnlockBundle());

    expect(messageTexts(effects)).toEqual([FALLBACK]);
    expect(effects.filter((effect) => effect.kind === 'set-flag')).toEqual([
      { kind: 'set-flag', flag: UNLOCK_FLAG, value: true },
    ]);
    expect(stateSnapshot(state)).toBe(before);
  });
});
