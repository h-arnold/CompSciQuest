// W7F-HINT-01/02/03 — the cooldown refusal for the ward ladder
// (docs/developer/hints.md §3). A second explicit hint inside the window must
// give one bounded refusal naming a single wait, and must leave the ladder's
// anchor, counters and the rest of the state untouched.
import { describe, expect, it } from 'vitest';
import type { GameViewData } from '../../src/application/GameViewData';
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
const SHOWN_TURN = 7;
const COUNTER_KEY = `hints-shown:${HINT_ID}`;

// The exact replacement sentence is a docs decision (hints.md §3 and the
// w7-hint-cooldown-copy review note). Pin it once here; the related rows assert
// behaviour rather than repeating the sentence.
const REFUSAL =
  'Think about it for a moment. That request used a turn, so ask this hint again after one more ordinary command.';

type StateDto = ReturnType<typeof readSave>['dto']['state'];

function messageEvents(
  events: readonly GameEvent[],
): Array<Extract<GameEvent, { type: 'message' }>> {
  return events.filter(
    (event): event is Extract<GameEvent, { type: 'message' }> =>
      event.type === 'message',
  );
}

function hasEvent(
  events: readonly GameEvent[],
  type: GameEvent['type'],
): boolean {
  return events.some((event) => event.type === type);
}

function submitBlockedHint(): {
  readonly batch: readonly GameEvent[];
  readonly scoreBefore: number;
  readonly scoreAfter: number;
  readonly hintsBefore: GameViewData['hints'];
  readonly hintsAfter: GameViewData['hints'];
  readonly before: StateDto;
  readonly after: StateDto;
} {
  const command: Command = { kind: 'hint', targetId: HINT_ID };
  const state = authoredState({
    roomId: 'room-assistance-intake',
    turn: SHOWN_TURN,
    // Game.submit advances the turn before the hint system reacts, so the
    // blocked request arrives on turn 8, one turn after the shown level.
    hints: { [HINT_ID]: { levelsShown: [1], lastShownTurn: SHOWN_TURN } },
    counters: { [COUNTER_KEY]: 1 },
  });
  const { game, storage } = authoredGame({
    state,
    overrides: { resolve: () => command },
  });
  const scoreBefore = game.getViewData().score;
  const hintsBefore = game.getViewData().hints;
  const before = readSave(game, storage).dto.state;
  const batch = game.submit('hint');
  const scoreAfter = game.getViewData().score;
  const hintsAfter = game.getViewData().hints;
  const after = readSave(game, storage).dto.state;
  return {
    batch,
    scoreBefore,
    scoreAfter,
    hintsBefore,
    hintsAfter,
    before,
    after,
  };
}

describe('W7F-HINT — ward ladder cooldown refusal copy', () => {
  it('W7F-HINT-01: a blocked second hint emits one bounded refusal and reveals no level', () => {
    const sequence = authoredBundle.hints.getById(HINT_ID);
    expect(sequence?.cooldownTurns).toBe(2);

    const { batch, scoreBefore, scoreAfter, before, after } =
      submitBlockedHint();
    const messages = messageEvents(batch);

    expect(messages).toHaveLength(1);
    expect(messages[0]?.text).toBe(REFUSAL);
    expect(hasEvent(batch, 'hint-shown')).toBe(false);
    expect(hasEvent(batch, 'hint-penalty-applied')).toBe(false);
    expect(hasEvent(batch, 'score-changed')).toBe(false);
    expect(scoreAfter).toBe(scoreBefore);
    expect(after.hints[HINT_ID]?.levelsShown).toEqual(
      before.hints[HINT_ID]?.levelsShown,
    );
    expect(after.hints[HINT_ID]?.levelsShown).toEqual([1]);
  });

  it('W7F-HINT-02: the refusal names one remaining command, not two competing waits', () => {
    const { batch } = submitBlockedHint();
    const text = messageTexts(batch)[0] ?? '';

    expect(text).toContain('one more ordinary command');
    expect(text.match(/ordinary command/giu) ?? []).toHaveLength(1);
    expect(text).not.toContain('Give it 2 turns.');
    expect(text).not.toContain('One ordinary command and you can ask again.');
  });

  it('W7F-HINT-03: the refused hint changes only the ordinary turn', () => {
    const {
      batch,
      scoreBefore,
      scoreAfter,
      hintsBefore,
      hintsAfter,
      before,
      after,
    } = submitBlockedHint();

    expect(hintsAfter).toEqual(hintsBefore);
    expect(after.hints).toEqual(before.hints);
    expect(after.hints[HINT_ID]?.lastShownTurn).toBe(SHOWN_TURN);
    expect(after.hints[HINT_ID]?.levelsShown).toEqual([1]);
    expect(after.counters[COUNTER_KEY]).toBe(before.counters[COUNTER_KEY]);
    expect(after.counters[COUNTER_KEY]).toBe(1);
    expect(after.flags).toEqual(before.flags);
    expect(after.player.lives).toBe(before.player.lives);
    expect(scoreAfter).toBe(scoreBefore);
    expect(after.turn).toBe(before.turn + 1);
    expect(hasEvent(batch, 'hint-shown')).toBe(false);
    expect(hasEvent(batch, 'hint-penalty-applied')).toBe(false);
  });
});
