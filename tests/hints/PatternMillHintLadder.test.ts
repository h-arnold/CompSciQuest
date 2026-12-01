// Weft Counter hint ladder contracts from PLAYTEST-pattern-mill.md finding 6
// and docs/developer/hints.md sections 3 and 4. Unlock keys and card copy are
// left to the authored cards, so no level text is pinned here.
import { describe, expect, it } from 'vitest';
import type { GameEvent } from '../../src/core/events/GameEvent';
import {
  authoredGame,
  authoredState,
  messageTexts,
} from '../fixtures/authored';

const HINT_ID = 'hint-weft-tally';
const PUZZLE_ID = 'puzzle-seat-the-ratchet';
const COUNTER_KEY = `turns-since:${PUZZLE_ID}`;
const EXHAUSTED = 'There is nothing more to suggest just now.';

function progress() {
  return {
    worldId: 'world-wjec-gcse-computer-science-2025-spec',
    areaId: 'area-1-4-programming-constructs',
    visitedRooms: ['room-weft-counter'],
    completedTopics: [],
    earnedScore: 0,
    maxScore: 12,
  };
}

function ladderFixture(turnsSince: number) {
  return authoredGame({
    state: authoredState({
      roomId: 'room-weft-counter',
      flags: { 'card-count-given': true },
      puzzles: { [PUZZLE_ID]: { phase: 'active' } },
      counters: { [COUNTER_KEY]: turnsSince },
      progress: [progress()],
    }),
  });
}

function shownHints(events: readonly GameEvent[]) {
  return events.filter((event) => event.type === 'hint-shown');
}

describe('Weft Counter hint ladder (hints.md sections 3 and 4)', () => {
  it('W7PM-06: a stuck hint waits for the unlock counter instead of expiring', () => {
    const { game } = ladderFixture(1);
    const batch = game.submit('hint');
    const text = messageTexts(batch).join(' ');
    expect(text).not.toContain(EXHAUSTED);
    expect(text.trim().length).toBeGreaterThan(0);
    expect(text).not.toMatch(/hint-weft|puzzle-seat|turns-since/iu);
    expect(shownHints(batch)).toEqual([]);
  });

  it('W7PM-06: a bare hint unlocks level one at the authored threshold', () => {
    const { game } = ladderFixture(3);
    const batch = game.submit('hint');
    expect(messageTexts(batch).join(' ')).not.toContain(EXHAUSTED);
    const shown = shownHints(batch);
    expect(shown).toHaveLength(1);
    expect(shown[0]).toMatchObject({
      type: 'hint-shown',
      hintId: HINT_ID,
      level: 1,
    });
  });

  it('W7PM-06: a second hint inside the cooldown is refused without another level', () => {
    const { game } = ladderFixture(3);
    game.submit('hint');
    const refused = game.submit('hint');
    expect(messageTexts(refused)).toHaveLength(1);
    expect(messageTexts(refused).join(' ')).toContain(
      'Think about it for a moment.',
    );
    expect(shownHints(refused)).toEqual([]);
  });
});
