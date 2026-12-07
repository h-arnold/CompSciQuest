// BSP-PROTECT-01: the producer record behind puzzle item protection
// (puzzles.md §2; application-and-ui.md §5.2; 1-6-logical-operations.md §5).
// Every flag comes from the canonical interaction tables through an in-memory
// bundle; no authored card, file system or browser is touched.
import { describe, expect, it } from 'vitest';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import { interactionFlagsForItem } from '../../src/core/commands/InteractionRules';
import { isItemRequiredByUnsolvedPuzzle } from '../../src/core/commands/PuzzleItemProtection';
import type { Puzzle } from '../../src/core/puzzles/Puzzle';
import type { Condition } from '../../src/core/rules/Condition';
import type { TurnContext } from '../../src/core/TurnContext';
import {
  booleBundle,
  booleItems,
  booleState,
  CANDLE_00,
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
  SIGN_ID,
  SOUP_ID,
  XOR_ONE_DISH,
} from '../fixtures/booleProducers';
import { catalogueOf, FakeRandom } from '../fixtures/persistence';
import {
  CLOSURE_FLAG,
  COUNTING_RATCHET_ID,
  flagUseItem,
  NEVER_FLAG,
  plainItem,
  protectionContext,
  protectionExit,
  protectionPuzzle,
  protectionQuiz,
  protectionRoom,
  QUIZ_FLAG,
  QUIZ_ID,
  setFlag,
  SLIP_TOOTH_ID,
  SPILL_FIXTURE_ID,
  spillFixtureItem,
  topicMatching,
} from '../fixtures/protectionClosure';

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

describe('puzzle item protection transitive closure (BSP-PROTECT-02..09)', () => {
  it('BSP-PROTECT-02: a show topic matching the item by itemIds contributes its set-flag to protection', () => {
    const context = protectionContext({
      items: booleItems('sign'),
      topics: [
        topicMatching(
          'topic-show-closure',
          { kind: 'show', itemIds: [SIGN_ID] },
          [setFlag(CLOSURE_FLAG)],
        ),
      ],
      puzzles: [protectionPuzzle('puzzle-closure', CLOSURE_FLAG)],
    });

    expect(interactionFlagsForItem(context, SIGN_ID)).toContain(CLOSURE_FLAG);
    expect(isItemRequiredByUnsolvedPuzzle(context, SIGN_ID)).toBe(true);
  });

  it('BSP-PROTECT-03: an askTell topic matching the item by objectIds contributes its set-flag to protection', () => {
    const context = protectionContext({
      items: booleItems('sign'),
      topics: [
        topicMatching(
          'topic-ask-closure',
          { kind: 'askTell', objectIds: [SIGN_ID] },
          [setFlag(CLOSURE_FLAG)],
        ),
      ],
      puzzles: [protectionPuzzle('puzzle-closure', CLOSURE_FLAG)],
    });

    expect(interactionFlagsForItem(context, SIGN_ID)).toContain(CLOSURE_FLAG);
    expect(isItemRequiredByUnsolvedPuzzle(context, SIGN_ID)).toBe(true);
  });

  it('BSP-PROTECT-04: an item feeding a read flag of an authored-use rule is protected through the closure', () => {
    const context = protectionContext({
      items: [...booleItems('checkDial'), spillFixtureItem()],
      puzzles: [protectionPuzzle('puzzle-compound-closure', COMPOUND_ROWS)],
    });

    // The check-dial rule reads the candle flags and sets the compound flag;
    // the spill produces only a candle flag, never the puzzle's own flag.
    const spillFlags = interactionFlagsForItem(context, SPILL_FIXTURE_ID);
    expect(spillFlags).toContain(CANDLE_00);
    expect(spillFlags).not.toContain(COMPOUND_ROWS);
    expect(isItemRequiredByUnsolvedPuzzle(context, SPILL_FIXTURE_ID)).toBe(
      true,
    );
  });

  it('BSP-PROTECT-05: an item feeding a fixed USE row required flag is protected through the closure', () => {
    const context = protectionContext({
      items: [plainItem(SLIP_TOOTH_ID), plainItem(COUNTING_RATCHET_ID)],
      puzzles: [
        protectionPuzzle('puzzle-ratchet', 'counting-ratchet-reseated'),
      ],
    });

    expect(interactionFlagsForItem(context, SLIP_TOOTH_ID)).toContain(
      'slip-tooth-pried',
    );
    expect(isItemRequiredByUnsolvedPuzzle(context, SLIP_TOOTH_ID)).toBe(true);
  });

  it('BSP-PROTECT-06: a topic-started quiz onPass flag protects the matched item', () => {
    const context = protectionContext({
      items: booleItems('sign'),
      topics: [
        topicMatching(
          'topic-quiz-closure',
          { kind: 'show', itemIds: [SIGN_ID] },
          [{ kind: 'start-quiz', quizId: QUIZ_ID, actorId: 'npc-1' }],
        ),
      ],
      quizzes: [protectionQuiz(QUIZ_ID, [setFlag(QUIZ_FLAG)])],
      puzzles: [protectionPuzzle('puzzle-quiz-closure', QUIZ_FLAG)],
    });

    expect(isItemRequiredByUnsolvedPuzzle(context, SIGN_ID)).toBe(true);
  });

  it('BSP-PROTECT-07: a solved requiring puzzle drops the item from protection', () => {
    const puzzle = protectionPuzzle('puzzle-closure', CLOSURE_FLAG);
    const context = protectionContext({
      items: booleItems('sign'),
      topics: [
        topicMatching(
          'topic-show-closure',
          { kind: 'show', itemIds: [SIGN_ID] },
          [setFlag(CLOSURE_FLAG)],
        ),
      ],
      puzzles: [puzzle],
      solvedPuzzles: [puzzle.id],
    });

    expect(isItemRequiredByUnsolvedPuzzle(context, SIGN_ID)).toBe(false);
  });

  it('BSP-PROTECT-08: a has-item requirement protects the named item', () => {
    const itemRequirementPuzzle: Puzzle = {
      id: 'puzzle-has-item',
      requirements: [{ kind: 'has-item', itemId: SIGN_ID }],
      onSolve: [],
      score: 0,
      dependsOn: [],
    };
    const context = protectionContext({
      items: booleItems('sign'),
      puzzles: [itemRequirementPuzzle],
    });

    expect(isItemRequiredByUnsolvedPuzzle(context, SIGN_ID)).toBe(true);
  });

  it('BSP-PROTECT-09: a quiz-passed requirement reached through a topic-started quiz protects the matched item', () => {
    const quizPassedPuzzle: Puzzle = {
      id: 'puzzle-quiz-passed',
      requirements: [{ kind: 'quiz-passed', quizId: QUIZ_ID }],
      onSolve: [],
      score: 0,
      dependsOn: [],
    };
    const context = protectionContext({
      items: booleItems('sign'),
      topics: [
        topicMatching(
          'topic-quiz-passed-closure',
          { kind: 'show', itemIds: [SIGN_ID] },
          [{ kind: 'start-quiz', quizId: QUIZ_ID, actorId: 'npc-1' }],
        ),
      ],
      quizzes: [protectionQuiz(QUIZ_ID, [setFlag('quiz-passed:' + QUIZ_ID)])],
      puzzles: [quizPassedPuzzle],
    });

    expect(isItemRequiredByUnsolvedPuzzle(context, SIGN_ID)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// EXIT-PROTECT-01..05: exits into unvisited rooms seed the needed set
// ---------------------------------------------------------------------------

const EXIT_GATE_ROOM = 'room-exit-gate';
const EXIT_TARGET_ROOM = 'room-exit-target';
const EXIT_ITEM_ID = 'item-exit-fixture';
const EXIT_FLAG = 'exit-gate-flag';

interface ExitGateOptions {
  readonly item?: ItemDefinition;
  readonly visitedRooms?: readonly string[];
  readonly playerRoomId?: string;
}

function exitGateContext(
  precondition: Condition,
  options: ExitGateOptions = {},
): TurnContext {
  return protectionContext({
    items: [options.item ?? plainItem(EXIT_ITEM_ID)],
    rooms: [
      protectionRoom(EXIT_GATE_ROOM, [
        protectionExit(EXIT_TARGET_ROOM, precondition),
      ]),
    ],
    ...(options.visitedRooms !== undefined && {
      visitedRooms: options.visitedRooms,
    }),
    ...(options.playerRoomId !== undefined && {
      playerRoomId: options.playerRoomId,
    }),
  });
}

describe('exit gate protection (EXIT-PROTECT-01..05)', () => {
  it('EXIT-PROTECT-01: an exit flag-set precondition into an unvisited room protects the item that produces it', () => {
    const context = exitGateContext(
      { kind: 'flag-set', flag: EXIT_FLAG },
      { item: flagUseItem(EXIT_ITEM_ID, EXIT_FLAG) },
    );

    expect(isItemRequiredByUnsolvedPuzzle(context, EXIT_ITEM_ID)).toBe(true);
  });

  it('EXIT-PROTECT-02: a has-item exit precondition protects the named item with no puzzle requirement', () => {
    const context = exitGateContext({
      kind: 'has-item',
      itemId: EXIT_ITEM_ID,
    });

    expect(isItemRequiredByUnsolvedPuzzle(context, EXIT_ITEM_ID)).toBe(true);
  });

  it('EXIT-PROTECT-03: a visited target room releases the exit protection', () => {
    const context = exitGateContext(
      { kind: 'has-item', itemId: EXIT_ITEM_ID },
      { visitedRooms: [EXIT_TARGET_ROOM] },
    );

    expect(isItemRequiredByUnsolvedPuzzle(context, EXIT_ITEM_ID)).toBe(false);
  });

  it('EXIT-PROTECT-04: the player current room counts as visited and the exit contributes nothing', () => {
    const context = exitGateContext(
      { kind: 'has-item', itemId: EXIT_ITEM_ID },
      { playerRoomId: EXIT_TARGET_ROOM },
    );

    expect(isItemRequiredByUnsolvedPuzzle(context, EXIT_ITEM_ID)).toBe(false);
  });

  it('EXIT-PROTECT-05: a composite exit precondition seeds every branch and protects the item named in one', () => {
    const context = exitGateContext({
      kind: 'all',
      of: [
        {
          kind: 'any',
          of: [
            { kind: 'has-item', itemId: EXIT_ITEM_ID },
            { kind: 'flag-set', flag: EXIT_FLAG },
          ],
        },
        { kind: 'not', of: { kind: 'flag-set', flag: NEVER_FLAG } },
      ],
    });

    expect(isItemRequiredByUnsolvedPuzzle(context, EXIT_ITEM_ID)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// WIN-PROTECT-01..03: a win-gating quiz seeds its pass flag
// ---------------------------------------------------------------------------

const WIN_ITEM_ID = 'item-win-starter';
const WIN_QUIZ_ID = 'quiz-win-gate';
const WIN_QUIZ_FLAG = 'quiz-passed:quiz-win-gate';
const WIN_TOPIC_ID = 'topic-win-starter';

interface WinGateOptions {
  readonly quizTopicId?: string;
  readonly flags?: Readonly<Record<string, boolean>>;
}

function winGateContext(options: WinGateOptions = {}): TurnContext {
  return protectionContext({
    items: [plainItem(WIN_ITEM_ID)],
    topics: [
      topicMatching(WIN_TOPIC_ID, { kind: 'show', itemIds: [WIN_ITEM_ID] }, [
        { kind: 'start-quiz', quizId: WIN_QUIZ_ID, actorId: 'npc-1' },
      ]),
    ],
    quizzes: [
      protectionQuiz(WIN_QUIZ_ID, [setFlag(WIN_QUIZ_FLAG)], {
        ...(options.quizTopicId !== undefined && {
          topicId: options.quizTopicId,
        }),
        questionIds: ['q-win-1', 'q-win-2', 'q-win-3', 'q-win-4'],
      }),
    ],
    ...(options.flags !== undefined && { flags: options.flags }),
  });
}

describe('win requirement protection (WIN-PROTECT-01..03)', () => {
  it('WIN-PROTECT-01: an unpassed win-gating quiz starter topic protects the matched item', () => {
    const context = winGateContext();

    expect(isItemRequiredByUnsolvedPuzzle(context, WIN_ITEM_ID)).toBe(true);
  });

  it('WIN-PROTECT-02: a starter topic of a quiz outside the win set does not protect the item', () => {
    const context = winGateContext({ quizTopicId: 'topic-optional-quiz' });

    expect(isItemRequiredByUnsolvedPuzzle(context, WIN_ITEM_ID)).toBe(false);
  });

  it('WIN-PROTECT-03: a passed win-gating quiz releases its starter topic item', () => {
    const context = winGateContext({ flags: { [WIN_QUIZ_FLAG]: true } });

    expect(isItemRequiredByUnsolvedPuzzle(context, WIN_ITEM_ID)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// REENTRY-PROTECT-01..02: a visited exit target can still need its gate
// ---------------------------------------------------------------------------

const REENTRY_GATE_ITEM_ID = 'item-reentry-gate';
const REENTRY_PRODUCER_ID = 'item-reentry-producer';
const REENTRY_GATE_ROOM = 'room-reentry-gate';
const REENTRY_TARGET_ROOM = 'room-reentry-target';
const REENTRY_FLAG = 'reentry-produced-flag';
const REENTRY_PUZZLE_ID = 'puzzle-reentry';

function reentryContext(isSolved: boolean): TurnContext {
  return protectionContext({
    items: [
      plainItem(REENTRY_GATE_ITEM_ID),
      flagUseItem(REENTRY_PRODUCER_ID, REENTRY_FLAG, REENTRY_TARGET_ROOM),
    ],
    rooms: [
      protectionRoom(REENTRY_GATE_ROOM, [
        protectionExit(REENTRY_TARGET_ROOM, {
          kind: 'has-item',
          itemId: REENTRY_GATE_ITEM_ID,
        }),
      ]),
      protectionRoom(REENTRY_TARGET_ROOM),
    ],
    puzzles: [protectionPuzzle(REENTRY_PUZZLE_ID, REENTRY_FLAG)],
    solvedPuzzles: isSolved ? [REENTRY_PUZZLE_ID] : [],
    visitedRooms: [REENTRY_TARGET_ROOM],
  });
}

describe('re-entry gate protection (REENTRY-PROTECT-01..02)', () => {
  it('REENTRY-PROTECT-01: a visited exit target stays seeded while its room producer can produce a needed flag', () => {
    const context = reentryContext(false);

    expect(isItemRequiredByUnsolvedPuzzle(context, REENTRY_GATE_ITEM_ID)).toBe(
      true,
    );
  });

  it('REENTRY-PROTECT-02: an exit releases once its room producer flag is no longer needed', () => {
    const context = reentryContext(true);

    expect(isItemRequiredByUnsolvedPuzzle(context, REENTRY_GATE_ITEM_ID)).toBe(
      false,
    );
  });
});
