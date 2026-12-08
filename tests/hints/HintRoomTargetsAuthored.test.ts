// Authored restrictive room-target cases (hint-room-targets plan §§2-3, 6
// items 4-5; docs/developer/hints.md §§3-4 as amended by plan §5). The
// threading-order and warp-walk cases go green only after plan §7 step 5
// regenerates the 1-4 hint cards with their owning room targets; the
// Finished Rail case guards the unfiltered automatic quiz branch (plan §3
// point 4) and may already pass before the slice.
import { describe, expect, it } from 'vitest';
import type { GameEvent } from '../../src/core/events/GameEvent';
import {
  activeQuizState,
  authoredBundle,
  authoredGame,
  authoredState,
  messageTexts,
  readSave,
} from '../fixtures/authored';

const THREADING_ROOM = 'room-threading-order';
const WARP_WALK_ROOM = 'room-warp-walk';
const FINISHED_RAIL_ROOM = 'room-finished-rail';
const THREADING_HINT = 'hint-threading-order';
const COLOUR_COURT_HINT = 'hint-colour-court';
const FINISHED_RAIL_HINT = 'hint-finished-rail';
const FINISHED_RAIL_QUIZ = 'quiz-finished-rail';
const DRESS_PUZZLE = 'puzzle-dress-the-warp';
const LIFT_PUZZLE = 'puzzle-lift-the-shed';

function patternMillProgress(roomId: string) {
  return {
    worldId: 'world-wjec-gcse-computer-science-2025-spec',
    areaId: 'area-1-4-programming-constructs',
    visitedRooms: [roomId],
    completedTopics: [],
    earnedScore: 0,
    maxScore: 12,
  };
}

function levelOneText(hintId: string): string {
  const level = authoredBundle.hints
    .getById(hintId)
    ?.levels.find((entry) => entry.level === 1);
  if (level === undefined) {
    throw new Error(`Authored hint '${hintId}' has no level 1.`);
  }
  return level.text;
}

function threadingLevelOneUnlockValue(): number {
  const level = authoredBundle.hints
    .getById(THREADING_HINT)
    ?.levels.find((entry) => entry.level === 1);
  if (level === undefined || level.unlock.kind !== 'counter-at-least') {
    throw new Error(
      `Authored hint '${THREADING_HINT}' level 1 has no counter-at-least unlock.`,
    );
  }
  return level.unlock.value;
}

function shownHints(events: readonly GameEvent[]): readonly GameEvent[] {
  return events.filter((event) => event.type === 'hint-shown');
}

function threadingState(dressCounter: number) {
  return authoredState({
    roomId: THREADING_ROOM,
    puzzles: {
      [LIFT_PUZZLE]: { phase: 'active' },
      [DRESS_PUZZLE]: { phase: 'unsolved' },
    },
    counters: {
      [`turns-since:${DRESS_PUZZLE}`]: dressCounter,
      // Larger than the threading-order counter, so a topic-union resolver
      // ranks the Colour Court ladder first (plan §1 reproduction).
      [`turns-since:${LIFT_PUZZLE}`]: dressCounter + 6,
    },
    progress: [patternMillProgress(THREADING_ROOM)],
  });
}

describe('authored restrictive room targets (plan §6 items 4-5)', () => {
  it('HRT-12: hint in room-threading-order returns hint-threading-order level 1, never hint-colour-court', () => {
    const unlock = threadingLevelOneUnlockValue();
    const { game, storage } = authoredGame({
      state: threadingState(unlock),
    });

    const batch = game.submit('hint');

    expect(shownHints(batch)).toEqual([
      {
        type: 'hint-shown',
        hintId: THREADING_HINT,
        level: 1,
        text: levelOneText(THREADING_HINT),
      },
    ]);
    const saved = readSave(game, storage).dto.state;
    expect(saved.hints[COLOUR_COURT_HINT]).toBeUndefined();
    expect(saved.counters[`hints-shown:${COLOUR_COURT_HINT}`]).toBeUndefined();
  });

  it('HRT-13: hint in room-threading-order before level 1 unlock returns the locked reply and changes no hint state', () => {
    const unlock = threadingLevelOneUnlockValue();
    const { game, storage } = authoredGame({
      state: threadingState(unlock - 1),
    });

    const batch = game.submit('hint');

    expect(shownHints(batch)).toEqual([]);
    // Single pin of the locked reply (HintSystem NOT_YET; hints.md §3
    // locked-versus-exhausted), per testing.md generated-copy rule.
    expect(messageTexts(batch)).toContain(
      'Not yet. The loom has not given you enough to offer a hint. Keep at your counts and ask again.',
    );
    const saved = readSave(game, storage).dto.state;
    expect(saved.hints[THREADING_HINT]).toBeUndefined();
    expect(saved.hints[COLOUR_COURT_HINT]).toBeUndefined();
    expect(saved.counters[`hints-shown:${THREADING_HINT}`]).toBeUndefined();
    expect(saved.counters[`hints-shown:${COLOUR_COURT_HINT}`]).toBeUndefined();
  });

  it('HRT-14: bare hint in room-warp-walk returns "No hints available here."', () => {
    const { game, storage } = authoredGame({
      state: authoredState({
        roomId: WARP_WALK_ROOM,
        puzzles: {},
        counters: {},
        hints: {},
        progress: [patternMillProgress(WARP_WALK_ROOM)],
      }),
    });

    const batch = game.submit('hint');

    expect(shownHints(batch)).toEqual([]);
    // Single pin of the no-context reply (HintSystem NO_CONTEXT; hints.md §3).
    expect(messageTexts(batch)).toContain('No hints available here.');
    expect(readSave(game, storage).dto.state.hints).toEqual({});
  });

  it('HRT-17: final wrong Finished Rail answer still delivers its automatic hint after the onFail move', () => {
    const quiz = authoredBundle.quizzes.getById(FINISHED_RAIL_QUIZ);
    if (quiz === undefined) {
      throw new Error(`Authored quiz '${FINISHED_RAIL_QUIZ}' is missing.`);
    }
    const finalQuestionId = quiz.questionIds.at(-1);
    const finalQuestion =
      finalQuestionId === undefined
        ? undefined
        : authoredBundle.questions.getById(finalQuestionId);
    if (finalQuestion === undefined) {
      throw new Error('The Finished Rail final question is missing.');
    }
    // Derive a wrong option from the bundle so the fixture cannot submit a
    // correct answer by accident if the card is regenerated.
    const wrongIndex = finalQuestion.options.findIndex(
      (_option, index) => !finalQuestion.correctOptionIds.includes(index),
    );
    if (wrongIndex === -1) {
      throw new Error('The Finished Rail final question has no wrong option.');
    }
    const quizState = activeQuizState(FINISHED_RAIL_QUIZ, {
      index: quiz.questionIds.length - 1,
      correctCount: 0,
      answers: Array.from({ length: quiz.questionIds.length - 1 }, () => 0),
    });
    const state = authoredState({
      roomId: FINISHED_RAIL_ROOM,
      puzzles: {},
      counters: { [`failed-attempts:${FINISHED_RAIL_QUIZ}`]: 0 },
      hints: {},
      progress: [patternMillProgress(FINISHED_RAIL_ROOM)],
      quiz: quizState,
    });
    const { game, storage } = authoredGame({ state });

    const batch = game.submit(`answer ${wrongIndex + 1}`);

    // Guard against a fixture mistake: the seeded answer is evaluated wrong.
    expect(batch).toContainEqual(
      expect.objectContaining({
        type: 'answer-evaluated',
        quizId: FINISHED_RAIL_QUIZ,
        correct: false,
      }),
    );
    expect(shownHints(batch)).toEqual([
      {
        type: 'hint-shown',
        hintId: FINISHED_RAIL_HINT,
        level: 1,
        text: levelOneText(FINISHED_RAIL_HINT),
      },
    ]);
    const saved = readSave(game, storage).dto.state;
    expect(saved.player.position.roomId).toBe('room-pattern-bureau');
    expect(saved.counters[`failed-attempts:${FINISHED_RAIL_QUIZ}`]).toBe(1);
    expect(saved.hints[FINISHED_RAIL_HINT]?.levelsShown).toEqual([1]);
  });
});
