// Deterministic fixtures for the indirect chute protection slice
// (BSP-PROTECT-02..07): conversation topics, quizzes, puzzles and item cards
// that exercise the transitive prerequisite closure. Every ID, flag and reply
// is a declared test literal; no authored YAML, real storage, clock,
// Math.random, network or file system is used.
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { ExitDefinition } from '../../src/content/ExitDefinition';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import type { RoomDefinition } from '../../src/content/RoomDefinition';
import { catalogueOf } from '../../src/content/Catalogue';
import type { Quiz } from '../../src/core/combat/Quiz';
import type { Effect } from '../../src/core/effects/Effect';
import type { GameState, GameStateDto } from '../../src/core/GameState';
import type { ConversationTopic } from '../../src/core/npcs/ConversationTopic';
import type { TopicMatch } from '../../src/core/npcs/TopicMatch';
import type { Puzzle } from '../../src/core/puzzles/Puzzle';
import type { Condition } from '../../src/core/rules/Condition';
import type { TurnContext } from '../../src/core/TurnContext';
import { scopedAliases } from './aliases';
import { booleBundle, ROOM_BACK_STAIRS } from './booleProducers';
import { FakeRandom, makeRuntimeState, makeStateDto } from './persistence';

export const CLOSURE_FLAG = 'closure-flag';
export const QUIZ_FLAG = 'quiz-passed:quiz-protection';
export const QUIZ_ID = 'quiz-protection';
export const NEVER_FLAG = 'never-set';

export const SLIP_TOOTH_ID = 'item-slip-tooth';
export const COUNTING_RATCHET_ID = 'item-counting-ratchet';
export const SPILL_FIXTURE_ID = 'item-spill-fixture';

export function setFlag(flag: string): Effect {
  return { kind: 'set-flag', flag, value: true };
}

export function plainItem(id: string): ItemDefinition {
  return {
    id,
    name: id,
    aliases: scopedAliases(id),
    portable: true,
    description: `A ${id} fixture.`,
    initialRoom: ROOM_BACK_STAIRS,
  };
}

// The spill's real card lights candles through targeted uses; the fixture keeps
// one row so a test can name exactly one produced flag.
export function spillFixtureItem(): ItemDefinition {
  return {
    ...plainItem(SPILL_FIXTURE_ID),
    name: 'spill',
    aliases: scopedAliases('spill'),
    targetedUses: [
      {
        targetId: 'item-candle-00',
        roomId: ROOM_BACK_STAIRS,
        effects: [setFlag('candle-00-lit')],
      },
    ],
  };
}

// A fixture room whose exits are the only reason its target could matter, so
// protection can be attributed to one exit gate.
export function protectionRoom(
  id: string,
  exits: readonly ExitDefinition[] = [],
): RoomDefinition {
  return {
    id,
    title: id,
    description: `A ${id} fixture room.`,
    exits,
    entryEffects: [],
    score: 0,
  };
}

export function protectionExit(
  targetRoomId: string,
  ...preconditions: readonly Condition[]
): ExitDefinition {
  return { direction: 'north', targetRoomId, preconditions };
}

// An item whose targeted use writes exactly one declared flag. The row is
// scoped to one room so a test can place the producer in an exit's target.
export function flagUseItem(
  id: string,
  flag: string,
  roomId: string = ROOM_BACK_STAIRS,
): ItemDefinition {
  return {
    ...plainItem(id),
    targetedUses: [
      {
        targetId: 'item-candle-00',
        roomId,
        effects: [setFlag(flag)],
      },
    ],
  };
}

export function protectionPuzzle(
  id: string,
  ...flags: readonly string[]
): Puzzle {
  return {
    id,
    requirements: flags.map((flag) => ({ kind: 'flag-set', flag })),
    onSolve: [],
    score: 0,
    dependsOn: [],
  };
}

export function topicMatching(
  id: string,
  match: TopicMatch,
  effects: readonly Effect[],
): ConversationTopic {
  return {
    id,
    match,
    isActive: { kind: 'not', of: { kind: 'flag-set', flag: NEVER_FLAG } },
    responses: [`The ${id} reply.`],
    strategy: { kind: 'once' },
    effects,
  };
}

export interface ProtectionQuizOptions {
  readonly topicId?: string;
  readonly questionIds?: readonly string[];
}

export function protectionQuiz(
  id: string,
  onPass: readonly Effect[],
  options: ProtectionQuizOptions = {},
): Quiz {
  return {
    id,
    actorId: 'npc-1',
    topicId: options.topicId ?? 'topic-1',
    score: 0,
    questionIds: options.questionIds ?? [],
    passMark: 1,
    onPass,
    onFail: [],
  };
}

export interface ProtectionBundleOptions {
  readonly items?: readonly ItemDefinition[];
  readonly rooms?: readonly RoomDefinition[];
  readonly topics?: readonly ConversationTopic[];
  readonly quizzes?: readonly Quiz[];
  readonly puzzles?: readonly Puzzle[];
}

export function protectionBundle(
  options: ProtectionBundleOptions = {},
): ContentBundle {
  const base = booleBundle(options.items ?? []);
  return {
    ...base,
    rooms: catalogueOf([...base.rooms.all, ...(options.rooms ?? [])]),
    conversationTopics: catalogueOf(options.topics ?? []),
    quizzes: catalogueOf(options.quizzes ?? []),
    puzzles: catalogueOf(options.puzzles ?? []),
  };
}

export interface ProtectionContextOptions extends ProtectionBundleOptions {
  readonly solvedPuzzles?: readonly string[];
  readonly visitedRooms?: readonly string[];
  readonly playerRoomId?: string;
  readonly flags?: Readonly<Record<string, boolean>>;
}

export function protectionContext(
  options: ProtectionContextOptions = {},
): TurnContext {
  const solved = new Set(options.solvedPuzzles);
  const puzzles: GameStateDto['puzzles'] = Object.fromEntries(
    (options.puzzles ?? []).map((puzzle) => [
      puzzle.id,
      { phase: solved.has(puzzle.id) ? 'solved' : 'unsolved' },
    ]),
  );
  const state: GameState = makeRuntimeState(
    makeStateDto({
      player: {
        position: {
          worldId: 'world-stub',
          areaId: 'area-stub',
          roomId: options.playerRoomId ?? ROOM_BACK_STAIRS,
        },
        inventory: [],
        lives: 3,
      },
      puzzles,
      flags: { ...options.flags },
      progress: [
        {
          worldId: 'world-stub',
          areaId: 'area-stub',
          visitedRooms: [...(options.visitedRooms ?? [])],
          completedTopics: [],
          earnedScore: 0,
          maxScore: 0,
        },
      ],
    }),
  );
  return {
    turn: state.turn,
    state,
    bundle: protectionBundle(options),
    random: new FakeRandom(),
    command: { kind: 'look' },
  };
}
