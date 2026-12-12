// W7F-HINT-01/02/03 — the cooldown refusal for the ward ladder
// (docs/developer/hints.md §3). A second explicit hint inside the window must
// give one bounded refusal naming a single wait, and must leave the ladder's
// anchor, counters and the rest of the state untouched.
import { describe, expect, it } from 'vitest';
import type { GameViewData } from '../../src/application/GameViewData';
import { catalogueOf } from '../../src/content/Catalogue';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { Command } from '../../src/core/commands/Command';
import type { GameEvent } from '../../src/core/events/GameEvent';
import type { HintSequence } from '../../src/core/hints/HintSequence';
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

// P-06 (hints.md §3): a blocked refusal must name the true remaining wait,
// max(1, N - (C - T) - 1), not the full window minus one. Seam justification:
// the lowest reliable player-visible seam is the Game.submit path used above
// and in HintFlow.test.ts (catalogueOf bundle override + resolve override), so
// these cases pin emitted message text and persisted hint state, never the
// private hintCooldownMessage/activeCooldown signatures. Shipped ladders are
// N=2 in the ward (checked above) and N=3 in four 1-6 ladders; the synthetic
// sequence below only varies cooldownTurns so N=3 and the N=1 boundary can be
// driven deterministically.
const P06_HINT_ID = 'hint-cooldown-test';

function cooldownFixture(
  cooldownTurns: number,
  shownTurn: number,
  currentTurn: number,
): {
  readonly batch: readonly GameEvent[];
  readonly before: StateDto;
  readonly after: StateDto;
} {
  const sequence: HintSequence = {
    id: P06_HINT_ID,
    targets: ['tutorial-mechanics'],
    levels: [
      {
        level: 1,
        text: 'First nudge text.',
        unlock: { kind: 'all', of: [] },
      },
      {
        level: 2,
        text: 'Second nudge text.',
        unlock: { kind: 'all', of: [] },
      },
    ],
    cooldownTurns,
  };
  const bundle: ContentBundle = {
    ...authoredBundle,
    hints: catalogueOf([sequence]),
  };
  const command: Command = { kind: 'hint', targetId: P06_HINT_ID };
  const state = authoredState({
    roomId: 'room-relay-hall',
    // Game.submit advances the turn before HintSystem reacts, so seed one
    // turn behind the request turn under test.
    turn: currentTurn - 1,
    hints: {
      [P06_HINT_ID]: { levelsShown: [1], lastShownTurn: shownTurn },
    },
    counters: { [`hints-shown:${P06_HINT_ID}`]: 1 },
  });
  const { game, storage } = authoredGame({
    bundle,
    state,
    overrides: { resolve: () => command },
  });
  const before = readSave(game, storage).dto.state;
  const batch = game.submit('hint');
  const after = readSave(game, storage).dto.state;
  return { batch, before, after };
}

function expectBlockedRefusal(
  result: ReturnType<typeof cooldownFixture>,
  shownTurn: number,
): string {
  const messages = messageEvents(result.batch);
  expect(messages).toHaveLength(1);
  const text = messages[0]?.text ?? '';
  expect(text).toContain('one more ordinary command');
  expect(hasEvent(result.batch, 'hint-shown')).toBe(false);
  expect(hasEvent(result.batch, 'hint-penalty-applied')).toBe(false);
  expect(result.after.hints).toEqual(result.before.hints);
  expect(result.after.hints[P06_HINT_ID]?.lastShownTurn).toBe(shownTurn);
  expect(result.after.hints[P06_HINT_ID]?.levelsShown).toEqual([1]);
  expect(result.after.counters[`hints-shown:${P06_HINT_ID}`]).toBe(1);
  return text;
}

describe('P-06 — hint cooldown true remaining wait (hints.md §3)', () => {
  const T = 10;

  it('P-06: N=3 at T+1 names one more ordinary command, not two', () => {
    const result = cooldownFixture(3, T, T + 1);
    const text = expectBlockedRefusal(result, T);
    expect(text).not.toContain('2 more ordinary commands');
    expect(text.match(/ordinary command/giu) ?? []).toHaveLength(1);
  });

  it('P-06: N=3 at T+2 still names the minimum one more ordinary command', () => {
    const result = cooldownFixture(3, T, T + 2);
    const text = expectBlockedRefusal(result, T);
    expect(text).not.toContain('2 more ordinary commands');
  });

  it('P-06: N=3 at T+3 shows the next level with no refusal', () => {
    const result = cooldownFixture(3, T, T + 3);
    expect(result.batch).toContainEqual({
      type: 'hint-shown',
      hintId: P06_HINT_ID,
      level: 2,
      text: 'Second nudge text.',
    });
    expect(messageTexts(result.batch).join(' ')).not.toContain(
      'Think about it for a moment.',
    );
    expect(result.after.hints[P06_HINT_ID]?.levelsShown).toEqual([1, 2]);
    expect(result.after.hints[P06_HINT_ID]?.lastShownTurn).toBe(T + 3);
  });

  it('P-06 boundary: N=2 at elapsed 1 keeps the existing refusal text', () => {
    const result = cooldownFixture(2, T, T + 1);
    const text = expectBlockedRefusal(result, T);
    expect(text).toBe(REFUSAL);
  });

  it('P-06 boundary: N=1 never blocks the next turn', () => {
    const result = cooldownFixture(1, T, T + 1);
    expect(result.batch).toContainEqual({
      type: 'hint-shown',
      hintId: P06_HINT_ID,
      level: 2,
      text: 'Second nudge text.',
    });
    expect(messageTexts(result.batch).join(' ')).not.toContain(
      'Think about it for a moment.',
    );
    expect(result.after.hints[P06_HINT_ID]?.levelsShown).toEqual([1, 2]);
    expect(result.after.hints[P06_HINT_ID]?.lastShownTurn).toBe(T + 1);
  });
});
