// BSP-PROTECT-01: the producer record behind puzzle item protection
// (puzzles.md §2; application-and-ui.md §5.2; 1-6-logical-operations.md §5).
// Every flag comes from the canonical interaction tables through an in-memory
// bundle; no authored card, file system or browser is touched.
import { describe, expect, it } from 'vitest';
import { interactionFlagsForItem } from '../../src/core/commands/InteractionRules';
import { isItemRequiredByUnsolvedPuzzle } from '../../src/core/commands/PuzzleItemProtection';
import type { Puzzle } from '../../src/core/puzzles/Puzzle';
import type { TurnContext } from '../../src/core/TurnContext';
import {
  booleBundle,
  booleItems,
  booleState,
  CANDLE_FLAGS,
  CHECK_DIAL_ID,
  CHECK_PLATE_ID,
  COMPOUND_ROWS,
  LEVER_A,
  LEVER_B,
  PANTRY_ROW,
  PRESS_HANDLE_ID,
  PUDDING_ID,
  ROOM_BACK_STAIRS,
  SOUP_ID,
  XOR_ONE_DISH,
} from '../fixtures/booleProducers';
import { catalogueOf, FakeRandom } from '../fixtures/persistence';

const DISH_PUZZLE_ID = 'puzzle-one-course';

const dishPuzzle: Puzzle = {
  id: DISH_PUZZLE_ID,
  requirements: [{ kind: 'flag-set', flag: XOR_ONE_DISH }],
  onSolve: [],
  score: 0,
  dependsOn: [],
};

function contextWithPuzzles(...puzzles: readonly Puzzle[]): TurnContext {
  const state = booleState({ roomId: ROOM_BACK_STAIRS });
  return {
    turn: state.turn,
    state,
    bundle: {
      ...booleBundle(
        booleItems('soup', 'pudding', 'checkPlate', 'checkDial', 'pressHandle'),
      ),
      puzzles: catalogueOf(puzzles),
    },
    random: new FakeRandom(),
    command: { kind: 'look' },
  };
}

describe('puzzle item protection producer record (BSP-PROTECT-01)', () => {
  it('BSP-PROTECT-01: interaction flags cover take, authored rule and reset rows so unsolved puzzles protect their items', () => {
    const context = contextWithPuzzles(dishPuzzle);

    expect(interactionFlagsForItem(context, SOUP_ID)).toContain(XOR_ONE_DISH);
    expect(interactionFlagsForItem(context, PUDDING_ID)).toContain(
      XOR_ONE_DISH,
    );
    expect(interactionFlagsForItem(context, CHECK_PLATE_ID)).toEqual(
      expect.arrayContaining([LEVER_A, LEVER_B, PANTRY_ROW]),
    );
    expect(interactionFlagsForItem(context, CHECK_DIAL_ID)).toEqual(
      expect.arrayContaining([...CANDLE_FLAGS, COMPOUND_ROWS]),
    );

    expect(isItemRequiredByUnsolvedPuzzle(context, SOUP_ID)).toBe(true);
    expect(isItemRequiredByUnsolvedPuzzle(context, PUDDING_ID)).toBe(true);
    expect(isItemRequiredByUnsolvedPuzzle(context, PRESS_HANDLE_ID)).toBe(
      false,
    );
  });
});
