// Red-first acceptance for the pre-existing unlock reply defect
// (branch content/menu-prompt-labels, PB-02 and its PB-02-02 guard). The acting
// item is injected as visible but not carried; every collaborator is an
// in-memory fake and no authored YAML, real storage, clock, random source or
// browser is used by the handler-level guard.

import { describe, expect, it } from 'vitest';
import { createInitial } from '../../src/core/GameState';
import {
  authoredBundle,
  authoredGame,
  authoredState,
  messageTexts,
  readSave,
} from '../fixtures/authored';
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

const WIRE_ID = 'item-bell-wire';
const BELL_ROOM = 'room-bobbin-window';
const EXPECTED_BELL_REPLY =
  'You need the bell wire in hand before it will turn in the intake bell.';

// The item-first unlock form from application-and-ui.md §5.1 L434-437 and the
// PB-02 row. The wire stands in the room but not in the player's inventory, so
// the reply must name it as the needed key and the scenery bell as the lock.
function wireVisibleButNotHeld() {
  return authoredState({
    roomId: BELL_ROOM,
    rooms: {
      ...createInitial(authoredBundle).toDto().rooms,
      [BELL_ROOM]: { inventory: [WIRE_ID] },
    },
  });
}

describe('unlock reply display names (content/menu-prompt-labels)', () => {
  it('PB-02: a scenery lock is named by its code-owned alias, never its ID', () => {
    const fixture = authoredGame({ state: wireVisibleButNotHeld() });
    const before = readSave(fixture.game, fixture.storage).dto.state;
    fixture.bus.batches.length = 0;
    const batch = fixture.game.submit('unlock bell wire with intake bell');
    const after = readSave(fixture.game, fixture.storage).dto.state;

    expect(messageTexts(batch)).toEqual([EXPECTED_BELL_REPLY]);
    expect(fixture.bus.batches).toEqual([batch]);
    expect(after.flags).toEqual(before.flags);
    expect(after.player.inventory).toEqual(before.player.inventory);
    expect(after.rooms).toEqual(before.rooms);
  });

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
