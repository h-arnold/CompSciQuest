// Production composition contract for QUIZ-HINT-01: real quiz command handling
// and the real hint reaction must join the existing ordered turn pipeline.
import { describe, expect, it } from 'vitest';
import type { GameStateDto } from '../../src/core/GameState';
import {
  authoredBundle,
  authoredGame,
  authoredState,
  eventTypes,
  readSave,
  switchyardProgress,
} from '../fixtures/authored';

function activeQuiz(quizId: string): GameStateDto['quiz'] {
  const quiz = authoredBundle.quizzes.getById(quizId);
  if (quiz === undefined) {
    throw new Error(`Authored quiz '${quizId}' is missing from the catalogue.`);
  }
  return {
    activeQuizId: quizId,
    questionIds: [...quiz.questionIds],
    index: 0,
    correctCount: 0,
    answers: [],
  };
}

describe('production quiz and hint wiring', () => {
  it('QUIZ-HINT-01: all authored quizzes and hints resolve, phase 4 solves before hinting and quiz answers stay in the command batch', () => {
    // Regenerated from the accepted cards, not invented: see
    // docs/content/1-2-1-data-representation/hints.yaml, the Boole Study quiz
    // and hint cards under docs/content/1-6-logical-operators/ and
    // walkthrough.md.
    expect(authoredBundle.quizzes.all).toHaveLength(22);
    expect(authoredBundle.hints.all).toHaveLength(29);
    for (const quiz of authoredBundle.quizzes.all) {
      expect(authoredBundle.quizzes.getById(quiz.id)).toBe(quiz);
    }
    for (const hint of authoredBundle.hints.all) {
      expect(authoredBundle.hints.getById(hint.id)).toBe(hint);
    }

    // The retired rehearsal puzzle has no accepted equivalent. The accepted
    // producer is the clock key targeted use, which writes master-set and
    // gallery-cooled. The phase-4 solve contract is re-anchored to the accepted
    // puzzle-pinning fixture whose two flags are satisfied by its producer.
    const hintState = authoredState({
      roomId: 'room-relay-hall',
      flags: { 'type-sorted': true, 'boolean-bit-linked': true },
      counters: { 'turns-since:puzzle-bin-the-values': 3 },
      puzzles: { 'puzzle-bin-the-values': { phase: 'unsolved' } },
      progress: [switchyardProgress()],
    });
    const hintFixture = authoredGame({ state: hintState });
    const hintBatch = hintFixture.game.submit('hint');
    const types = eventTypes(hintBatch);
    expect(types).toContain('puzzle-solved');
    expect(types).toContain('hint-shown');
    expect(types.indexOf('hint-shown')).toBeGreaterThan(
      types.indexOf('puzzle-solved'),
    );
    expect(hintBatch).toContainEqual(
      expect.objectContaining({
        type: 'hint-shown',
        hintId: 'hint-bin-values',
        level: 1,
      }),
    );
    expect(hintFixture.bus.batches).toEqual([hintBatch]);

    const quizState = authoredState({
      roomId: 'room-switch-gallery',
      flags: { 'master-set': true },
      quiz: activeQuiz('quiz-relay-prologue'),
      progress: [switchyardProgress()],
    });
    const quizFixture = authoredGame({ state: quizState });
    const answerBatch = quizFixture.game.submit('answer 3');
    expect(answerBatch).toContainEqual(
      expect.objectContaining({
        type: 'answer-evaluated',
        quizId: 'quiz-relay-prologue',
        correct: true,
      }),
    );
    const saved = readSave(quizFixture.game, quizFixture.storage).dto.state;
    expect(saved.quiz.answers).toEqual([2]);
    expect(saved.quiz.index).toBe(1);
    expect(quizFixture.bus.batches[0]).toEqual(answerBatch);
  });
});
