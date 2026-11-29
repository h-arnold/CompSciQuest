// W7-F3 — `answer` with no active quiz (combat.md §4). The reply must close the
// attempt in world and direct the player back to the AI about orientation.
// State, bundle and collaborators are deterministic in-memory fixtures.
import { describe, expect, it } from 'vitest';
import type { GameEvent } from '../../src/core/events/GameEvent';
import {
  authoredGame,
  authoredState,
  gameplaySnapshot,
  messageTexts,
  readSave,
} from '../fixtures/authored';

const OLD_BARE_LINE = 'Nobody asked you anything.';

function messageEvents(
  events: readonly GameEvent[],
): Array<Extract<GameEvent, { type: 'message' }>> {
  return events.filter(
    (event): event is Extract<GameEvent, { type: 'message' }> =>
      event.type === 'message',
  );
}

describe('W7-F3 — answer outside a quiz', () => {
  it('W7-F3: answer 2 with no active quiz closes the attempt and changes no state', () => {
    // No active quiz: this is the state left after an attempt has ended.
    const state = authoredState({ roomId: 'room-binary-hall' });
    expect(state.quiz.activeQuizId).toBeUndefined();

    const { game, storage } = authoredGame({ state });
    const before = readSave(game, storage).dto.state;
    const batch = game.submit('answer 2');
    const after = readSave(game, storage).dto.state;

    expect(messageEvents(batch)).toHaveLength(1);
    const text = messageTexts(batch)[0] ?? '';
    expect(text).toMatch(/closed/iu);
    expect(text).toMatch(/ask the ai/iu);
    expect(text).toMatch(/orientation/iu);
    expect(text).not.toContain(OLD_BARE_LINE);

    expect(gameplaySnapshot(after)).toBe(gameplaySnapshot(before));
    expect(game.getViewData().turn).toBe(before.turn + 1);
  });
});
