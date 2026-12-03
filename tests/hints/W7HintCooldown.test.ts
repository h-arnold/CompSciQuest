// W7-F2 — a second explicit hint inside the cooldown (hints.md §3). The ward
// ladders declare cooldownTurns: 2; a refusal must name the wait and say how an
// ordinary command clears it, without revealing a hint answer or changing state.
import { describe, expect, it } from 'vitest';
import type { Command } from '../../src/core/commands/Command';
import type { GameEvent } from '../../src/core/events/GameEvent';
import {
  authoredBundle,
  authoredGame,
  authoredState,
  messageTexts,
  readSave,
} from '../fixtures/authored';

const HINT_ID = 'hint-assistance-intake';

function messageEvents(
  events: readonly GameEvent[],
): Array<Extract<GameEvent, { type: 'message' }>> {
  return events.filter(
    (event): event is Extract<GameEvent, { type: 'message' }> =>
      event.type === 'message',
  );
}

describe('W7-F2 — hint cooldown refusal', () => {
  it('W7-F2: a hint asked on the next turn names the wait and leaves hint state untouched', () => {
    const sequence = authoredBundle.hints.getById(HINT_ID);
    expect(sequence?.cooldownTurns).toBe(2);

    const state = authoredState({
      roomId: 'room-assistance-intake',
      turn: 7,
      // Game.submit advances the turn before the hint system reacts, so an
      // anchor of 7 makes the second request turn 8, one turn after the hint.
      hints: { [HINT_ID]: { levelsShown: [1], lastShownTurn: 7 } },
      counters: { [`hints-shown:${HINT_ID}`]: 1 },
    });
    const command: Command = { kind: 'hint', targetId: HINT_ID };
    const { game, storage } = authoredGame({
      state,
      overrides: { resolve: () => command },
    });
    const before = readSave(game, storage).dto.state;
    const scoreBefore = state.score;
    const batch = game.submit('hint');
    const after = readSave(game, storage).dto.state;

    expect(messageEvents(batch)).toHaveLength(1);
    const text = messageTexts(batch)[0] ?? '';
    expect(text).toContain('one more ordinary command');
    expect(text).toMatch(/turn/iu);
    expect(text).toMatch(/ordinary command/iu);

    expect(batch.some((event) => event.type === 'hint-shown')).toBe(false);
    expect(after.hints).toEqual(before.hints);
    expect(after.flags).toEqual(before.flags);
    expect(game.getViewData().score).toBe(scoreBefore);
    expect(after.player.lives).toBe(before.player.lives);
    expect(game.getViewData().turn).toBe(before.turn + 1);
  });
});
