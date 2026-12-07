// Red tests for the settled GameViewData.hints clears in
// application-and-ui.md §7.2 and hints.md §3: a room change empties the view,
// and a ladder whose target completes stops appearing while other ladders stay.
// Both clears are view-only; persisted hint records and counters do not move.
import { describe, expect, it } from 'vitest';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { HintLevel } from '../../src/core/hints/HintSequence';
import {
  authoredBundle,
  authoredGame,
  authoredState,
  readSave,
  switchyardProgress,
} from '../fixtures/authored';

function levelOf(
  bundle: ContentBundle,
  hintId: string,
  level: number,
): HintLevel {
  const definition = bundle.hints
    .getById(hintId)
    ?.levels.find((entry) => entry.level === level);
  if (definition === undefined) {
    throw new Error(`Authored hint '${hintId}' has no level ${level}.`);
  }
  return definition;
}

describe('GameViewData.hints clears (application-and-ui.md §7.2)', () => {
  it('RT-04: moving to another room empties the hint view and leaves hint records and counters alone', () => {
    const { game, storage } = authoredGame({
      state: authoredState({
        roomId: 'room-relay-hall',
        // Keeps the authored carry-surge hazard from bouncing the move back.
        flags: { 'counting-done': true },
        progress: [switchyardProgress()],
      }),
    });
    const text = levelOf(authoredBundle, 'hint-bin-values', 1).text;
    expect(game.submit('hint puzzle bin the values')).toContainEqual({
      type: 'hint-shown',
      hintId: 'hint-bin-values',
      level: 1,
      text,
    });
    expect(game.getViewData().hints).toEqual([
      { hintId: 'hint-bin-values', level: 1, text },
    ]);
    const before = readSave(game, storage).dto.state;
    expect(before.hints['hint-bin-values']).toEqual({
      levelsShown: [1],
      lastShownTurn: before.turn,
    });
    expect(before.counters['hints-shown:hint-bin-values']).toBe(1);

    const move = game.submit('north');
    expect(move).toContainEqual(
      expect.objectContaining({
        type: 'room-entered',
        room: expect.objectContaining({ id: 'room-counting-deck' }),
      }),
    );
    const after = readSave(game, storage).dto.state;
    expect(after.hints).toEqual(before.hints);
    expect(after.counters['hints-shown:hint-bin-values']).toBe(1);
    expect(after.progress[0]?.earnedScore).toBe(
      before.progress[0]?.earnedScore,
    );

    const afterView = game.getViewData();
    expect(afterView.position.roomId).toBe('room-counting-deck');
    expect(afterView.hints).toEqual([]);
  });

  it('RT-05: solving a displayed ladder target hides that ladder only and leaves hint records and counters alone', () => {
    const { game, storage } = authoredGame({
      state: authoredState({
        roomId: 'room-mark-racks',
        heldItems: ['item-glyph-tile'],
        flags: { 'pixel-colour-binary': true },
        progress: [switchyardProgress()],
      }),
    });
    expect(game.submit('hint puzzle verify the glyphs')).toContainEqual(
      expect.objectContaining({
        type: 'hint-shown',
        hintId: 'hint-verify-glyphs',
        level: 1,
      }),
    );
    expect(game.submit('hint puzzle frame the mosaic')).toContainEqual(
      expect.objectContaining({
        type: 'hint-shown',
        hintId: 'hint-frame-mosaic',
        level: 1,
      }),
    );
    expect(game.getViewData().hints.map((view) => view.hintId)).toEqual([
      'hint-verify-glyphs',
      'hint-frame-mosaic',
    ]);
    const before = readSave(game, storage).dto.state;
    expect(before.hints['hint-frame-mosaic']).toEqual({
      levelsShown: [1],
      lastShownTurn: before.turn,
    });
    expect(before.counters['hints-shown:hint-frame-mosaic']).toBe(1);
    expect(before.counters['hints-shown:hint-verify-glyphs']).toBe(1);

    const solved = game.submit('use glyph tile on mosaic frame');
    expect(solved).toContainEqual(
      expect.objectContaining({
        type: 'puzzle-solved',
        puzzleId: 'puzzle-frame-the-mosaic',
      }),
    );
    const after = readSave(game, storage).dto.state;
    expect(after.puzzles['puzzle-frame-the-mosaic']?.phase).toBe('solved');
    expect(after.hints).toEqual(before.hints);
    expect(after.counters['hints-shown:hint-frame-mosaic']).toBe(1);
    expect(after.counters['hints-shown:hint-verify-glyphs']).toBe(1);
    expect(solved.some((event) => event.type === 'hint-penalty-applied')).toBe(
      false,
    );

    expect(game.getViewData().hints.map((view) => view.hintId)).toEqual([
      'hint-verify-glyphs',
    ]);
  });

  it('RT-05: a ladder whose quiz has been passed stops appearing while another ladder stays', () => {
    const { game } = authoredGame({
      state: authoredState({
        roomId: 'room-counting-deck',
        hints: {
          'hint-tally-carries': { levelsShown: [1], lastShownTurn: 1 },
          'hint-bin-values': { levelsShown: [1], lastShownTurn: 2 },
        },
        flags: { 'quiz-passed:quiz-relay-conversion': true },
        progress: [switchyardProgress()],
      }),
    });
    expect(game.getViewData().hints.map((view) => view.hintId)).toEqual([
      'hint-bin-values',
    ]);
  });

  it('RT-05: passing one quiz for a shared spec topic keeps the other ladder visible', () => {
    const quiz = authoredBundle.quizzes.getById('quiz-colour-court');
    if (quiz === undefined) {
      throw new Error('The authored quiz-colour-court is missing.');
    }
    const { game, storage } = authoredGame({
      state: authoredState({
        roomId: 'room-warp-walk',
        hints: {
          'hint-weft-tally': { levelsShown: [1], lastShownTurn: 1 },
          'hint-colour-court': { levelsShown: [1], lastShownTurn: 2 },
        },
        counters: {
          'hints-shown:hint-weft-tally': 1,
          'hints-shown:hint-colour-court': 1,
        },
        quiz: {
          activeQuizId: quiz.id,
          questionIds: [...quiz.questionIds],
          index: 0,
          correctCount: 0,
          answers: [],
        },
        progress: [switchyardProgress()],
      }),
    });
    expect(game.getViewData().hints.map((view) => view.hintId)).toEqual([
      'hint-weft-tally',
      'hint-colour-court',
    ]);
    const before = readSave(game, storage).dto.state;

    // Only quiz-colour-court is answered; the other ladder's quiz stays unpassed.
    for (let guard = 0; guard < quiz.questionIds.length; guard += 1) {
      const live = readSave(game, storage).dto.state.quiz;
      if (live.activeQuizId === undefined) break;
      const questionId = live.questionIds[live.index];
      const option =
        questionId === undefined
          ? undefined
          : authoredBundle.questions.getById(questionId)?.correctOptionIds[0];
      if (option === undefined) {
        throw new Error(`Question '${questionId}' has no correct option.`);
      }
      game.submit(`answer ${option + 1}`);
    }

    const after = readSave(game, storage).dto.state;
    expect(after.flags['quiz-passed:quiz-colour-court']).toBe(true);
    expect(after.flags['quiz-passed:quiz-weft-tally']).not.toBe(true);
    expect(after.hints).toEqual(before.hints);
    expect(after.counters['hints-shown:hint-weft-tally']).toBe(1);
    expect(after.counters['hints-shown:hint-colour-court']).toBe(1);

    expect(game.getViewData().hints.map((view) => view.hintId)).toEqual([
      'hint-weft-tally',
    ]);
  });

  it('RT-06: load clears the hint view, a later hint restores it and the next room change clears it again', () => {
    const { game, storage } = authoredGame({
      state: authoredState({ roomId: 'room-assistance-intake' }),
    });
    const firstHintLevel = 1;
    const intake = levelOf(
      authoredBundle,
      'hint-assistance-intake',
      firstHintLevel,
    );
    expect(game.submit('hint')).toContainEqual({
      type: 'hint-shown',
      hintId: 'hint-assistance-intake',
      level: 1,
      text: intake.text,
    });
    expect(game.getViewData().hints).toEqual([
      { hintId: 'hint-assistance-intake', level: 1, text: intake.text },
    ]);
    // readSave performs the save that the load below restores from.
    const before = readSave(game, storage).dto.state;
    expect(before.hints['hint-assistance-intake']).toEqual({
      levelsShown: [1],
      lastShownTurn: before.turn,
    });
    expect(before.counters['hints-shown:hint-assistance-intake']).toBe(1);

    expect(game.submit('load')).toContainEqual({
      type: 'message',
      text: 'Game loaded.',
    });
    const after = readSave(game, storage).dto.state;
    expect(after.hints).toEqual(before.hints);
    expect(after.counters['hints-shown:hint-assistance-intake']).toBe(1);
    expect(game.getViewData().hints).toEqual([]);

    expect(game.submit('east')).toContainEqual(
      expect.objectContaining({
        type: 'room-entered',
        room: expect.objectContaining({ id: 'room-assistance-demonstration' }),
      }),
    );
    expect(game.getViewData().hints).toEqual([]);
    const demonstration = levelOf(
      authoredBundle,
      'hint-assistance-demonstration',
      firstHintLevel,
    );
    expect(game.submit('hint')).toContainEqual({
      type: 'hint-shown',
      hintId: 'hint-assistance-demonstration',
      level: 1,
      text: demonstration.text,
    });
    expect(game.getViewData().hints).toContainEqual({
      hintId: 'hint-assistance-demonstration',
      level: 1,
      text: demonstration.text,
    });

    expect(game.submit('west')).toContainEqual(
      expect.objectContaining({
        type: 'room-entered',
        room: expect.objectContaining({ id: 'room-assistance-intake' }),
      }),
    );
    expect(game.getViewData().hints).toEqual([]);
  });

  it('RT-06: continueGame and importSave clear the hint view and leave persisted hints and counters alone', () => {
    const { game, storage } = authoredGame({
      state: authoredState({ roomId: 'room-assistance-intake' }),
    });
    expect(game.submit('hint')).toContainEqual(
      expect.objectContaining({
        type: 'hint-shown',
        hintId: 'hint-assistance-intake',
        level: 1,
      }),
    );
    const { dto } = readSave(game, storage);
    expect(dto.state.hints['hint-assistance-intake']).toBeDefined();
    expect(dto.state.counters['hints-shown:hint-assistance-intake']).toBe(1);

    game.continueGame(dto);
    expect(game.getViewData().hints).toEqual([]);
    const afterContinue = readSave(game, storage).dto.state;
    expect(afterContinue.hints).toEqual(dto.state.hints);
    expect(afterContinue.counters['hints-shown:hint-assistance-intake']).toBe(
      1,
    );

    const imported = game.importSave(JSON.stringify(dto));
    expect(imported.ok).toBe(true);
    expect(game.getViewData().hints).toEqual([]);
    const afterImport = readSave(game, storage).dto.state;
    expect(afterImport.hints).toEqual(dto.state.hints);
    expect(afterImport.counters['hints-shown:hint-assistance-intake']).toBe(1);
  });
});
