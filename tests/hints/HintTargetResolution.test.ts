// RT-03 guard for hints.md §3 step 1. An explicit ladder id takes precedence
// over room context, including when a competing ladder for the same room has
// already completed. The explicit-target checks record behaviour that already
// conforms; the bare-request check is red until the room fallback skips a
// completed ladder.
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

function racksState(): ReturnType<typeof authoredState> {
  return authoredState({
    roomId: 'room-mark-racks',
    turn: 4,
    // The glyph ladder has finished, but its recorded hint remains in state.
    puzzles: { 'puzzle-verify-the-glyphs': { phase: 'solved' } },
    hints: { 'hint-verify-glyphs': { levelsShown: [1], lastShownTurn: 2 } },
    counters: { 'hints-shown:hint-verify-glyphs': 1 },
    progress: [switchyardProgress()],
  });
}

describe('explicit hint targets (hints.md §3 step 1)', () => {
  it('RT-03: a typed racks puzzle id shows the named ladder despite a completed competing ladder', () => {
    const expectedText = levelOf(authoredBundle, 'hint-file-marks', 1).text;
    const explicit = authoredGame({ state: racksState() });
    const batch = explicit.game.submit('hint puzzle file the marks');
    expect(batch).toContainEqual({
      type: 'hint-shown',
      hintId: 'hint-file-marks',
      level: 1,
      text: expectedText,
    });
    const saved = readSave(explicit.game, explicit.storage).dto.state;
    expect(saved.hints['hint-file-marks']).toEqual({
      levelsShown: [1],
      lastShownTurn: saved.turn,
    });

    // The authored hint sequence id is accepted as an explicit target too.
    const bySequenceId = authoredGame({ state: racksState() });
    expect(bySequenceId.game.submit('hint hint file marks')).toContainEqual({
      type: 'hint-shown',
      hintId: 'hint-file-marks',
      level: 1,
      text: expectedText,
    });

    // In the same state a bare request no longer falls through to the
    // completed competing ladder, so the explicit id above is doing the work.
    const contextual = authoredGame({ state: racksState() });
    const fallback = contextual.game.submit('hint');
    expect(fallback).not.toContainEqual(
      expect.objectContaining({
        type: 'hint-shown',
        hintId: 'hint-verify-glyphs',
      }),
    );
  });
});
