// Ladder selection contracts for PLAYTEST-pattern-mill-retest.md Finding 1 and
// docs/developer/hints.md sections 3 and 4. Both ladders are active at once, so
// the resolver must choose by context rather than by whichever puzzle happens
// to be visited first. Level prose is left to the authored cards.
import { describe, expect, it } from 'vitest';
import { UNKNOWN_COMMAND_MESSAGE } from '../../src/core/commands/verbs/index';
import type { GameEvent } from '../../src/core/events/GameEvent';
import {
  activeQuizState,
  authoredBundle,
  authoredGame,
  authoredState,
  messageTexts,
} from '../fixtures/authored';

const HINT_ID = 'hint-weft-tally';
const BELL_HINT_ID = 'hint-bobbin-window';
const PUZZLE_ID = 'puzzle-seat-the-ratchet';
const BELL_PUZZLE_ID = 'puzzle-mend-the-bell';
const RATCHET_COUNTER = `turns-since:${PUZZLE_ID}`;
const BELL_COUNTER = `turns-since:${BELL_PUZZLE_ID}`;
const QUIZ_COUNTER = 'turns-since:puzzle-lift-the-shed';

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

function baseState() {
  return {
    roomId: 'room-weft-counter',
    flags: { 'card-count-given': true },
    hints: {},
    counters: {
      [RATCHET_COUNTER]: 24,
      [BELL_COUNTER]: 5,
    },
    progress: [progress()],
  };
}

function ladderFixture(order: readonly string[] = [BELL_PUZZLE_ID, PUZZLE_ID]) {
  const puzzles: Record<string, { readonly phase: 'active' }> = {};
  for (const id of order) puzzles[id] = { phase: 'active' };
  return authoredGame({ state: authoredState({ ...baseState(), puzzles }) });
}

function quizFixture() {
  return authoredGame({
    state: authoredState({
      ...baseState(),
      puzzles: {
        [BELL_PUZZLE_ID]: { phase: 'active' },
        [PUZZLE_ID]: { phase: 'active' },
      },
      counters: {
        ...baseState().counters,
        [QUIZ_COUNTER]: 3,
      },
      quiz: activeQuizState('quiz-colour-court'),
    }),
  });
}

function shownHints(events: readonly GameEvent[]) {
  return events.filter((event) => event.type === 'hint-shown');
}

function expectRatchetLevelOne(
  batch: readonly GameEvent[],
  label?: string,
): void {
  const shown = shownHints(batch);
  expect(shown, label).toHaveLength(1);
  expect(shown[0], label).toMatchObject({
    type: 'hint-shown',
    hintId: HINT_ID,
    level: 1,
  });
  expect(messageTexts(batch), label).not.toContain(UNKNOWN_COMMAND_MESSAGE);
}

describe('Weft Counter ladder selection (hints.md sections 3 and 4)', () => {
  it('W7PM-09: authored ladder unlock keys and thresholds stay on the cards', () => {
    const weft = authoredBundle.hints.getById(HINT_ID);
    expect(weft?.targets).toContain(PUZZLE_ID);
    expect(
      weft?.levels.map((level) => ({
        level: level.level,
        unlock: level.unlock,
      })),
    ).toEqual([
      {
        level: 1,
        unlock: {
          kind: 'counter-at-least',
          key: RATCHET_COUNTER,
          value: 3,
        },
      },
      {
        level: 2,
        unlock: {
          kind: 'counter-at-least',
          key: 'hints-shown:hint-weft-tally',
          value: 1,
        },
      },
      {
        level: 3,
        unlock: {
          kind: 'counter-at-least',
          key: 'hints-shown:hint-weft-tally',
          value: 2,
        },
      },
    ]);
    expect(weft?.autoOfferAfter).toBe(1);
    expect(weft?.cooldownTurns).toBe(2);

    const bell = authoredBundle.hints.getById(BELL_HINT_ID);
    expect(bell?.targets).toContain(BELL_PUZZLE_ID);
    expect(
      bell?.levels.map((level) => ({
        level: level.level,
        unlock: level.unlock,
      })),
    ).toEqual([
      {
        level: 1,
        unlock: {
          kind: 'counter-at-least',
          key: BELL_COUNTER,
          value: 3,
        },
      },
      {
        level: 2,
        unlock: {
          kind: 'counter-at-least',
          key: 'hints-shown:hint-bobbin-window',
          value: 1,
        },
      },
      {
        level: 3,
        unlock: {
          kind: 'counter-at-least',
          key: 'hints-shown:hint-bobbin-window',
          value: 2,
        },
      },
    ]);
    expect(bell?.autoOfferAfter).toBe(1);
    expect(bell?.cooldownTurns).toBe(2);
  });

  it('W7PM-09: a plain hint serves the stuck ratchet ladder while the bell puzzle is active', () => {
    for (const order of [
      [BELL_PUZZLE_ID, PUZZLE_ID],
      [PUZZLE_ID, BELL_PUZZLE_ID],
    ]) {
      const label = `active puzzle order ${order.join(' then ')}`;
      const { game } = ladderFixture(order);
      const batch = game.submit('hint');
      expectRatchetLevelOne(batch, label);
    }
  });

  it.each([
    {
      name: 'an explicit puzzle target serves the ratchet ladder',
      command: 'hint puzzle-seat-the-ratchet',
    },
    {
      name: 'a hint sequence id resolves the same ladder',
      command: 'hint hint-weft-tally',
    },
    {
      name: 'an unresolvable typed word acts as a bare hint and resolves by context',
      command: 'hint ratchet',
    },
  ])('W7PM-09: $name', ({ command }) => {
    const { game } = ladderFixture();
    expectRatchetLevelOne(game.submit(command));
  });

  it('W7PM-09: an explicit target keeps its ladder while a quiz is active', () => {
    const bare = quizFixture();
    const bareShown = shownHints(bare.game.submit('hint'));
    expect(bareShown).toHaveLength(1);
    expect(bareShown[0]).toMatchObject({
      type: 'hint-shown',
      hintId: 'hint-colour-court',
      level: 1,
    });

    const explicit = quizFixture();
    expectRatchetLevelOne(explicit.game.submit('hint puzzle-seat-the-ratchet'));

    const sequenceId = quizFixture();
    expectRatchetLevelOne(sequenceId.game.submit('hint hint-weft-tally'));
  });
});
