// Automatic puzzle hint offers scoped to ladders reachable from the current
// room (hints.md §3 step 3 + §4 Puzzle trigger, H3). C-HA-09 (quiz branch
// unaffected) is already covered by QUIZ-HINT-09 in HintFlow.test.ts, whose
// quiz ladder targets only the quiz ID; it is not duplicated here.
import { describe, expect, it } from 'vitest';
import {
  authoredBundle,
  authoredGame,
  authoredState,
  messageTexts,
  readSave,
  switchyardProgress,
} from '../fixtures/authored';

const HINT_ID = 'hint-tally-carries';
const PUZZLE_ID = 'puzzle-tally-the-carries';
const COUNTER_KEY = `turns-since:${PUZZLE_ID}`;

function tallyThreshold(): number {
  const threshold = authoredBundle.hints.getById(HINT_ID)?.autoOfferAfter;
  if (threshold === undefined) {
    throw new Error(
      "Authored hint 'hint-tally-carries' has no automatic offer threshold.",
    );
  }
  return threshold;
}

function firstHintText(): string {
  const definition = authoredBundle.hints
    .getById(HINT_ID)
    ?.levels.find((entry) => entry.level === 1);
  if (definition === undefined) {
    throw new Error(`Authored hint '${HINT_ID}' has no level 1.`);
  }
  return definition.text;
}

function tallyState(roomId: string, turnsSince: number) {
  return authoredState({
    roomId,
    counters: { [COUNTER_KEY]: turnsSince },
    puzzles: { 'puzzle-tally-the-carries': { phase: 'active' } },
    progress: [switchyardProgress()],
  });
}

function earnedScore(
  progress: readonly { readonly earnedScore: number }[],
): number {
  return progress.reduce((total, entry) => total + entry.earnedScore, 0);
}

describe('automatic puzzle hints scoped to the current room', () => {
  it('C-HA-03: crossing in unreachable room-signal-vault emits no hint', () => {
    const threshold = tallyThreshold();
    const { game, storage } = authoredGame({
      state: tallyState('room-signal-vault', threshold - 1),
    });

    const batch = game.submit('look');

    expect(readSave(game, storage).dto.state.counters[COUNTER_KEY]).toBe(
      threshold,
    );
    expect(
      batch.filter(
        (event) => event.type === 'hint-shown' && event.hintId === HINT_ID,
      ),
    ).toEqual([]);
    expect(messageTexts(batch)).not.toContain(firstHintText());
  });

  it('E-HA-01: suppressed crossing leaves hint state, counters and score unchanged', () => {
    const threshold = tallyThreshold();
    const state = tallyState('room-signal-vault', threshold - 1);
    const scoreBefore = state.score;
    const { game, storage } = authoredGame({ state });

    const batch = game.submit('look');

    expect(batch.some((event) => event.type === 'hint-shown')).toBe(false);
    expect(batch.some((event) => event.type === 'hint-penalty-applied')).toBe(
      false,
    );
    const saved = readSave(game, storage).dto.state;
    expect(saved.counters[COUNTER_KEY]).toBe(threshold);
    expect(saved.hints[HINT_ID]).toBeUndefined();
    expect(saved.counters[`hints-shown:${HINT_ID}`]).toBeUndefined();
    expect(earnedScore(saved.progress)).toBe(scoreBefore);
    expect(saved.puzzles[PUZZLE_ID]?.phase).toBe('active');
    expect(saved.quiz).toEqual({
      questionIds: [],
      index: 0,
      correctCount: 0,
      answers: [],
    });
  });

  it('C-HA-02: reachable via mapped spec topic in room-counting-deck still fires', () => {
    const threshold = tallyThreshold();
    const { game, storage } = authoredGame({
      state: tallyState('room-counting-deck', threshold - 1),
    });

    const batch = game.submit('look');

    expect(readSave(game, storage).dto.state.counters[COUNTER_KEY]).toBe(
      threshold,
    );
    expect(batch).toContainEqual({
      type: 'hint-shown',
      hintId: HINT_ID,
      level: 1,
      text: firstHintText(),
    });
    expect(batch).toContainEqual({
      type: 'hint-penalty-applied',
      hintId: HINT_ID,
      delta: 0,
    });
  });

  it('C-HA-04: crossing missed in unreachable room does not fire on later arrival in reachable room', () => {
    const threshold = tallyThreshold();
    // Cross the threshold in room-signal-vault, then take the two north
    // exits (vault -> relay hall -> counting deck) back into reach and look
    // again. Holding the carry token keeps the carry-surge hazard from
    // moving the player back to the relay hall before phase 4, so the
    // arrival turn really is spent in the counting deck. A deferred offer
    // (>= trigger or pending flag) would fire on that arrival turn; the
    // missed offer never fires again while the counter stays above.
    const { game, storage } = authoredGame({
      state: authoredState({
        roomId: 'room-signal-vault',
        counters: { [COUNTER_KEY]: threshold - 1 },
        puzzles: { 'puzzle-tally-the-carries': { phase: 'active' } },
        progress: [switchyardProgress()],
        heldItems: ['item-carry-token'],
      }),
    });

    const crossing = game.submit('look');
    expect(crossing.some((event) => event.type === 'hint-shown')).toBe(false);

    const toHall = game.submit('north');
    expect(toHall.some((event) => event.type === 'hint-shown')).toBe(false);

    const arrival = game.submit('north');
    expect(arrival.some((event) => event.type === 'hint-shown')).toBe(false);

    const later = game.submit('look');
    expect(later.some((event) => event.type === 'hint-shown')).toBe(false);

    const saved = readSave(game, storage).dto.state;
    expect(saved.player.position.roomId).toBe('room-counting-deck');
    expect(saved.counters[COUNTER_KEY]).toBeGreaterThan(threshold);
  });
});
