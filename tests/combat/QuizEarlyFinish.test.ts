// Red tests for matrix rows RT-01 and RT-02 on branch
// fix/relay-tower-low-findings. Contract: docs/developer/combat.md §3 steps 4–5.
// A scored attempt must finish on the answer that makes the pass mark
// unreachable, even while unanswered questions remain. No expectation here is
// weakened to make the current (ask-question-while-any-remain) behaviour pass.
import { describe, expect, it } from 'vitest';
import {
  activeQuizState,
  authoredGame,
  authoredState,
  readSave,
  switchyardProgress,
} from '../fixtures/authored';

const QUIZ_ID = 'quiz-relay-types';

function unreachableAttempt() {
  // quiz-relay-types is authored with passMark 3 across four questions. One
  // wrong answer is already recorded (index 0; correct option is index 3).
  // Answering question 2 wrong at index 1 leaves two unanswered questions,
  // so correctCount (0) + remaining (2) = 2 < 3: the pass is unreachable.
  return authoredGame({
    state: authoredState({
      roomId: 'room-relay-hall',
      progress: [switchyardProgress()],
      quiz: activeQuizState(QUIZ_ID, {
        index: 1,
        correctCount: 0,
        answers: [0],
      }),
    }),
  });
}

describe('quiz early finish (combat.md §3 steps 4–5)', () => {
  it('RT-01: an unreachable pass mark finishes the attempt on that answer without asking another question', () => {
    const { game, storage } = unreachableAttempt();

    const batch = game.submit('answer 1');

    // Guard against a fixture mistake: the seeded answer is evaluated first.
    expect(batch).toContainEqual(
      expect.objectContaining({
        type: 'answer-evaluated',
        quizId: QUIZ_ID,
        correct: false,
      }),
    );
    // The attempt finishes here: no follow-up question is emitted for it.
    expect(batch.some((event) => event.type === 'question-asked')).toBe(false);
    expect(readSave(game, storage).dto.state.quiz.activeQuizId).toBeUndefined();
  });

  it('RT-02: the early finish emits one failed quiz-ended, applies onFail once and stays cleared on later turns', () => {
    const { game, storage } = unreachableAttempt();
    const before = readSave(game, storage).dto.state.player.lives;

    const batch = game.submit('answer 1');

    expect(batch).toContainEqual(
      expect.objectContaining({
        type: 'answer-evaluated',
        quizId: QUIZ_ID,
        correct: false,
      }),
    );

    const ended = batch.filter((event) => event.type === 'quiz-ended');
    expect(ended).toEqual([
      expect.objectContaining({ quizId: QUIZ_ID, passed: false }),
    ]);

    // onFail is change-lives (-1) + move-player + message: applied exactly once.
    expect(
      batch.filter((event) => event.type === 'lives-changed'),
    ).toHaveLength(1);
    expect(
      batch.filter(
        (event) =>
          event.type === 'room-entered' && event.room.id === 'room-relay-hall',
      ),
    ).toHaveLength(1);

    const cleared = readSave(game, storage).dto.state;
    expect(cleared.quiz.activeQuizId).toBeUndefined();
    expect(cleared.quiz.index).toBe(0);
    expect(cleared.quiz.correctCount).toBe(0);
    expect(cleared.quiz.answers).toEqual([]);
    expect(cleared.player.lives).toBe(Math.max(0, before - 1));

    // A later answer must not end the quiz again nor re-apply onFail.
    const later = game.submit('answer 1');
    expect(later.some((event) => event.type === 'quiz-ended')).toBe(false);
    expect(later.some((event) => event.type === 'lives-changed')).toBe(false);
    expect(later.some((event) => event.type === 'room-entered')).toBe(false);
    const after = readSave(game, storage).dto.state;
    expect(after.quiz.activeQuizId).toBeUndefined();
    expect(after.quiz.answers).toEqual([]);
    expect(after.player.lives).toBe(Math.max(0, before - 1));
  });
});
