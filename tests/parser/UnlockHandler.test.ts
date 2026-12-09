// Red-first acceptance for the pre-existing unlock reply defect
// (branch content/menu-prompt-labels, PB-02-02 guard). Every collaborator is
// an in-memory fake and no authored YAML, real storage, clock, random source
// or browser is used by the handler-level guard.

import { describe, expect, it } from 'vitest';
import { loadVerbTable } from '../fixtures/parser';
import {
  messageTexts as effectTexts,
  stateSnapshot,
  W7_CABINET_NAME,
  W7_KEY_NAME,
  W7_UNLOCK_COMMAND,
  w7UnlockContext,
  w7UnlockState,
} from '../fixtures/wardW7Infrastructure';

describe('unlock reply display names (content/menu-prompt-labels)', () => {
  it('PB-02-02: an ordinary item lock keeps its authored name in the same reply', async () => {
    const table = await loadVerbTable();
    const state = w7UnlockState(false);
    const context = w7UnlockContext(state);
    const before = stateSnapshot(state);
    const handler = table.getCommandHandler(W7_UNLOCK_COMMAND);
    expect(handler, 'unlock must have a verb handler').toBeTypeOf('function');

    const effects = handler?.(W7_UNLOCK_COMMAND, context) ?? [];

    expect(effectTexts(effects)).toEqual([
      `You need the ${W7_KEY_NAME} in hand before it will turn in the ${W7_CABINET_NAME}.`,
    ]);
    expect(effects).toHaveLength(1);
    expect(stateSnapshot(state)).toBe(before);
  });
});
