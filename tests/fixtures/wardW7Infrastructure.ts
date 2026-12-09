// Deterministic fixtures for the ward unlock, gate and hint infrastructure
// gates. Every object is an in-memory test literal: no authored content prose,
// no real storage, clock, random source, network or file system.
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { Command } from '../../src/core/commands/Command';
import type { Effect } from '../../src/core/effects/Effect';
import type { GameState, GameStateDto } from '../../src/core/GameState';
import type { HintSequence } from '../../src/core/hints/HintSequence';
import type { TurnContext } from '../../src/core/TurnContext';
import {
  catalogueOf,
  FakeRandom,
  makeBundle,
  makeRuntimeState,
  makeStateDto,
} from './persistence';
import { scopedAliases } from './aliases';

export const W7_WORLD_ID = 'world-fixture-ward';
export const W7_AREA_ID = 'area-fixture-ward';
export const W7_ROOM_ID = 'room-fixture-records';
export const W7_INTAKE_ROOM_ID = 'room-fixture-intake';
export const W7_DEMONSTRATION_ROOM_ID = 'room-fixture-demonstration';

// ---------------------------------------------------------------------------
// W7F-03..05 — unlock commands and in-world refusal
// ---------------------------------------------------------------------------

export const W7_KEY_ID = 'item-assistance-practice-key';
export const W7_CABINET_ID = 'item-assistance-practice-cabinet';
export const W7_KEY_NAME = 'Practice key';
export const W7_CABINET_NAME = 'Practice cabinet';
export const W7_KEY_ALIASES = ['practice key', 'ward practice key'];
export const W7_CABINET_ALIASES = ['practice cabinet', 'ward practice cabinet'];

export function w7UnlockBundle(): ContentBundle {
  const base = makeBundle();
  return {
    ...base,
    items: catalogueOf([
      {
        id: W7_KEY_ID,
        name: W7_KEY_NAME,
        aliases: scopedAliases(...W7_KEY_ALIASES),
        portable: true,
        description: 'A small practice key.',
        initialRoom: W7_ROOM_ID,
      },
      {
        id: W7_CABINET_ID,
        name: W7_CABINET_NAME,
        aliases: scopedAliases(...W7_CABINET_ALIASES),
        portable: false,
        description: 'A locked practice cabinet.',
        initialRoom: W7_ROOM_ID,
      },
    ]),
  };
}

export function w7UnlockState(hasKey: boolean): GameState {
  return makeRuntimeState(
    makeStateDto({
      player: {
        position: {
          worldId: W7_WORLD_ID,
          areaId: W7_AREA_ID,
          roomId: W7_ROOM_ID,
        },
        inventory: hasKey ? [W7_KEY_ID] : [],
        lives: 3,
      },
      rooms: {
        [W7_ROOM_ID]: { inventory: [W7_CABINET_ID] },
      },
      flags: {},
    }),
  );
}

export const W7_UNLOCK_COMMAND: Command = {
  kind: 'unlock',
  itemId: W7_KEY_ID,
  targetId: W7_CABINET_ID,
};

export function w7UnlockContext(state: GameState): TurnContext {
  return {
    turn: state.turn,
    state,
    bundle: w7UnlockBundle(),
    random: new FakeRandom([0]),
    command: W7_UNLOCK_COMMAND,
  };
}

export function stateSnapshot(state: GameState): string {
  return JSON.stringify({
    player: state.player,
    rooms: state.rooms,
    flags: state.flags,
    lives: state.player.lives,
    score: state.score,
  });
}

export function messageTexts(effects: readonly Effect[]): string[] {
  return effects.flatMap((effect) =>
    effect.kind === 'message' ? [effect.text] : [],
  );
}

// ---------------------------------------------------------------------------
// W7F-06 — RuleEngine gate denial
// ---------------------------------------------------------------------------

export const W7_AUTHORS_BLOCKED_TEXT =
  "The teaching ports are dark until the ward's calibration mark is entered.";
export const W7_GATE_FALLBACK = 'That way is closed for now.';

type Condition = Parameters<
  import('../../src/core/rules/ConditionEvaluator').ConditionEvaluator['evaluate']
>[0];

export interface W7GateExit {
  readonly direction: 'east';
  readonly targetRoomId: string;
  readonly preconditions: readonly Condition[];
  readonly blockedText?: string;
}

export function w7GateBundle(exits: readonly W7GateExit[]): ContentBundle {
  const base = makeBundle();
  return {
    ...base,
    rooms: catalogueOf([
      {
        id: W7_ROOM_ID,
        title: 'Fixture records room',
        description: 'A deterministic fixture room.',
        exits,
        entryEffects: [],
        score: 0,
      },
    ]),
  };
}

export function w7GateState(): GameState {
  return makeRuntimeState(
    makeStateDto({
      player: {
        position: {
          worldId: W7_WORLD_ID,
          areaId: W7_AREA_ID,
          roomId: W7_ROOM_ID,
        },
        inventory: [],
        lives: 3,
      },
      rooms: { [W7_ROOM_ID]: { inventory: [] } },
      flags: {},
    }),
  );
}

// ---------------------------------------------------------------------------
// W7F-08/09/13 — quiz identifiers shared with the hint ladders
// ---------------------------------------------------------------------------

export const W7_QUIZ_ID = 'quiz-assistance-orientation';

export const W7_QUESTION_IDS = ['q-w7-1', 'q-w7-2'] as const;

// ---------------------------------------------------------------------------
// W7F-12 — room-scoped hint ladders
// ---------------------------------------------------------------------------

export const W7_HINT_IDS = [
  'hint-assistance-orientation',
  'hint-assistance-intake',
  'hint-assistance-demonstration',
] as const;

function w7HintSequence(
  id: (typeof W7_HINT_IDS)[number],
  targetRoomId: string,
): HintSequence {
  return {
    id,
    targets: [targetRoomId],
    levels: [
      {
        level: 1,
        text: `Fixture ${id} level one.`,
        unlock: {
          kind: 'counter-at-least',
          key: `hints-shown:${id}`,
          value: 0,
        },
      },
      {
        level: 2,
        text: `Fixture ${id} level two.`,
        unlock: {
          kind: 'counter-at-least',
          key: `hints-shown:${id}`,
          value: 1,
        },
      },
      {
        level: 3,
        text: `Fixture ${id} level three.`,
        unlock: {
          kind: 'counter-at-least',
          key: `hints-shown:${id}`,
          value: 2,
        },
      },
    ],
  };
}

export function w7HintBundle(): ContentBundle {
  const base = makeBundle();
  const hints = [
    w7HintSequence('hint-assistance-orientation', W7_ROOM_ID),
    w7HintSequence('hint-assistance-intake', W7_INTAKE_ROOM_ID),
    w7HintSequence('hint-assistance-demonstration', W7_DEMONSTRATION_ROOM_ID),
  ];
  return {
    ...base,
    hints: catalogueOf(hints),
    quizzes: catalogueOf([
      {
        id: W7_QUIZ_ID,
        actorId: 'npc-fixture-ai',
        topicId: 'topic-fixture-ward',
        score: 0,
        questionIds: [...W7_QUESTION_IDS],
        passMark: 1,
        onPass: [],
        onFail: [],
        hintSequenceId: 'hint-assistance-orientation',
      },
    ]),
    questions: catalogueOf(
      W7_QUESTION_IDS.map((id, index) => ({
        id,
        prompt: `Fixture question ${String(index + 1)}.`,
        options: ['First', 'Second'],
        correctOptionIds: [0],
        explanation: `Fixture explanation ${String(index + 1)}.`,
      })),
    ),
  };
}

export function w7HintState(
  roomId: string,
  options: {
    readonly activeQuizId?: string;
    readonly intakeLevelShown?: boolean;
  } = {},
): GameStateDto {
  return makeStateDto({
    player: {
      position: { worldId: W7_WORLD_ID, areaId: W7_AREA_ID, roomId },
      inventory: [],
      lives: 3,
    },
    rooms: {
      [W7_ROOM_ID]: { inventory: [] },
      [W7_INTAKE_ROOM_ID]: { inventory: [] },
      [W7_DEMONSTRATION_ROOM_ID]: { inventory: [] },
    },
    flags: {},
    hints:
      options.intakeLevelShown === true
        ? { 'hint-assistance-intake': { levelsShown: [1], lastShownTurn: 3 } }
        : {},
    counters:
      options.intakeLevelShown === true
        ? { 'hints-shown:hint-assistance-intake': 1 }
        : {},
    quiz:
      options.activeQuizId === undefined
        ? { questionIds: [], index: 0, correctCount: 0, answers: [] }
        : {
            activeQuizId: options.activeQuizId,
            questionIds: [...W7_QUESTION_IDS],
            index: 0,
            correctCount: 0,
            answers: [],
          },
  });
}
