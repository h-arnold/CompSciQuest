// w7-boole-final-hint evidence pins from docs/developer/hints.md §3: the room
// tier ranks a room-targeted ladder above a topic-only one, and a shown level
// advances or waits but is never served twice. Real authored Boole content is
// used so room, hint and puzzle IDs are the shipped ones; hint prose stays on
// the cards and is never duplicated here.
import { describe, expect, it } from 'vitest';
import type { GameEvent } from '../../src/core/events/GameEvent';
import {
  authoredBundle,
  authoredGame,
  authoredState,
  messageTexts,
} from '../fixtures/authored';

const AND_HINT = 'hint-and-trial';
const COMPOUND_HINT = 'hint-compound-rows';
const XOR_HINT = 'hint-xor-trial';
const AND_PUZZLE = 'puzzle-and-trial';
const COMPOUND_PUZZLE = 'puzzle-compound-rows';
const XOR_PUZZLE = 'puzzle-xor-trial';

type HintShown = Extract<GameEvent, { type: 'hint-shown' }>;

function shownHints(events: readonly GameEvent[]): HintShown[] {
  return events.filter(
    (event): event is HintShown => event.type === 'hint-shown',
  );
}

describe('Boole hint ladders (hints.md §3 and §4)', () => {
  it('w7-boole-final-hint A: the room-targeted AND ladder outranks the topic-only compound ladder', () => {
    const state = authoredState({
      roomId: 'room-servants-hall',
      puzzles: {
        [AND_PUZZLE]: { phase: 'active' },
        [COMPOUND_PUZZLE]: { phase: 'active' },
      },
      counters: {
        [`turns-since:${AND_PUZZLE}`]: 6,
        [`turns-since:${COMPOUND_PUZZLE}`]: 20,
      },
    });
    const { game } = authoredGame({ state });

    const shown = shownHints(game.submit('hint'));

    expect(shown).toHaveLength(1);
    expect(shown[0]).toMatchObject({
      type: 'hint-shown',
      hintId: AND_HINT,
      level: 1,
    });
    // The losing ladder is untouched: no level recorded and no shown counter.
    expect(state.hints[COMPOUND_HINT]).toBeUndefined();
    expect(state.counters[`hints-shown:${COMPOUND_HINT}`]).toBeUndefined();
  });

  it('w7-boole-final-hint B: a shown level advances to the next unlocked level and never repeats', () => {
    const state = authoredState({
      roomId: 'room-back-stairs',
      turn: 10,
      puzzles: { [XOR_PUZZLE]: { phase: 'active' } },
      hints: {
        [XOR_HINT]: { levelsShown: [1], lastShownTurn: 1 },
      },
      counters: {
        [`turns-since:${XOR_PUZZLE}`]: 6,
        [`hints-shown:${XOR_HINT}`]: 1,
      },
    });
    const { game } = authoredGame({ state });

    const shown = shownHints(game.submit('hint'));

    expect(shown).toHaveLength(1);
    expect(shown[0]).toMatchObject({
      type: 'hint-shown',
      hintId: XOR_HINT,
      level: 2,
    });
    // The shown level advances; the already-shown level 1 is never re-served.
    expect(shown.some((event) => event.level === 1)).toBe(false);
    expect(state.hints[XOR_HINT]?.levelsShown).toEqual([1, 2]);
  });

  it('w7-boole-final-hint C: a shown level is never re-served when the next level is locked', () => {
    const state = authoredState({
      roomId: 'room-back-stairs',
      turn: 10,
      puzzles: { [XOR_PUZZLE]: { phase: 'active' } },
      hints: {
        [XOR_HINT]: { levelsShown: [1], lastShownTurn: 1 },
      },
      counters: {
        [`turns-since:${XOR_PUZZLE}`]: 6,
        // Inconsistent on purpose: L1 is shown but its pacing counter is absent.
        [`hints-shown:${XOR_HINT}`]: 0,
      },
    });
    const { game } = authoredGame({ state });

    const events = game.submit('hint');

    expect(shownHints(events)).toEqual([]);
    const messages = messageTexts(events);
    expect(messages).toEqual([expect.stringMatching(/^Not yet\./u)]);
    // The bounded reply is not a re-served level: no authored level prose.
    const xorLevels = authoredBundle.hints.getById(XOR_HINT)?.levels ?? [];
    expect(xorLevels.length).toBeGreaterThan(0);
    for (const level of xorLevels) {
      expect(messages).not.toContain(level.text);
    }
    // The negative case leaves the hint ledger untouched.
    expect(state.hints[XOR_HINT]).toEqual({
      levelsShown: [1],
      lastShownTurn: 1,
    });
    expect(state.counters[`hints-shown:${XOR_HINT}`]).toBe(0);
  });
});
