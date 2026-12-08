// Deterministic fixture for conditional room descriptions (feature-32 S3;
// conditional-text.md §Read sites). Content is built directly here, bypassing
// authoring validation, so the self-visit snapshot cases can construct the
// shape validation rejects. No storage, clock, randomness or file system is
// read; randomness is the injected FakeRandom from the persistence fixture.
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { RoomDefinition } from '../../src/content/RoomDefinition';
import type { GameEvent, RoomSummary } from '../../src/core/events/GameEvent';
import type { GameState, GameStateDto } from '../../src/core/GameState';
import { createConditionEvaluator } from '../../src/core/rules/ConditionEvaluator';
import { createWorld, type World } from '../../src/core/World';
import {
  FakeRandom,
  catalogueOf,
  makeBundle,
  makeRuntimeState,
  makeStateDto,
  makeTopic,
} from './persistence';

export const WORLD_ID = 'world-stub';
export const AREA_A = 'area-ct-a';
export const AREA_B = 'area-ct-b';
export const START_ID = 'room-ct-start';
export const SAME_ID = 'room-ct-same';
export const CROSSED_ID = 'room-ct-crossed';
export const SNAPSHOT_ID = 'room-ct-snapshot';
export const MARKER_ID = 'room-ct-marker';
export const PLAIN_ID = 'room-ct-plain';
export const LIT_FLAG = 'ct-lamp-lit';
export const LIVES_BEFORE = 2;
export const LIVES_ON_ARRIVAL = 4;

const AREA_OF_ROOM: Readonly<Record<string, string>> = {
  [START_ID]: AREA_A,
  [SAME_ID]: AREA_A,
  [SNAPSHOT_ID]: AREA_A,
  [MARKER_ID]: AREA_A,
  [PLAIN_ID]: AREA_A,
  [CROSSED_ID]: AREA_B,
};

const ALL_ROOM_IDS = Object.keys(AREA_OF_ROOM);

function ctRooms(): readonly RoomDefinition[] {
  return [
    {
      id: START_ID,
      title: 'Start Room',
      description: 'Start room description.',
      exits: [
        { direction: 'east', targetRoomId: SAME_ID, preconditions: [] },
        { direction: 'south', targetRoomId: CROSSED_ID, preconditions: [] },
        { direction: 'north', targetRoomId: SNAPSHOT_ID, preconditions: [] },
        { direction: 'west', targetRoomId: MARKER_ID, preconditions: [] },
        { direction: 'up', targetRoomId: PLAIN_ID, preconditions: [] },
      ],
      entryEffects: [],
      score: 0,
    },
    {
      id: SAME_ID,
      title: 'Same Room',
      description: {
        default: 'Same room, lamp dark.',
        variants: [
          {
            when: { kind: 'flag-set', flag: LIT_FLAG },
            text: 'Same room, lamp lit.',
          },
        ],
      },
      exits: [
        {
          direction: 'west',
          targetRoomId: START_ID,
          preconditions: [],
          stateText: {
            open: 'Back to start, open',
            shut: 'Back to start, shut',
          },
        },
      ],
      entryEffects: [],
      score: 0,
    },
    {
      id: CROSSED_ID,
      title: 'Crossed Room',
      description: {
        default: 'Crossed room, elsewhere.',
        variants: [
          {
            when: { kind: 'in-room', roomId: CROSSED_ID },
            text: 'Crossed room, entered now.',
          },
        ],
      },
      exits: [
        { direction: 'north', targetRoomId: START_ID, preconditions: [] },
      ],
      entryEffects: [],
      score: 0,
    },
    {
      id: SNAPSHOT_ID,
      title: 'Snapshot Room',
      description: {
        default: 'Snapshot room, first sight.',
        variants: [
          {
            when: { kind: 'visited-room', roomId: SNAPSHOT_ID },
            text: 'Snapshot room, second sight.',
          },
        ],
      },
      exits: [
        {
          direction: 'east',
          targetRoomId: START_ID,
          preconditions: [{ kind: 'visited-room', roomId: SNAPSHOT_ID }],
          stateText: {
            open: 'Snapshot doorway open',
            shut: 'Snapshot doorway shut',
          },
        },
      ],
      entryEffects: [],
      score: 0,
    },
    {
      id: MARKER_ID,
      title: 'Marker Room',
      description: {
        default: 'The dark room holds the ${item:lamp} on its bench.',
        variants: [
          {
            when: { kind: 'flag-set', flag: LIT_FLAG },
            text: 'The lit room holds the ${item:lamp} on its bench.',
          },
        ],
      },
      exits: [{ direction: 'east', targetRoomId: START_ID, preconditions: [] }],
      entryEffects: [],
      score: 0,
    },
    {
      id: PLAIN_ID,
      title: 'Plain Room',
      description: 'Plain room description.',
      exits: [{ direction: 'down', targetRoomId: START_ID, preconditions: [] }],
      entryEffects: [],
      score: 0,
    },
  ];
}

export function ctBundle(): ContentBundle {
  const base = makeBundle({
    topics: [
      makeTopic({ id: 'topic-ct-a' }, WORLD_ID, AREA_A),
      makeTopic({ id: 'topic-ct-b' }, WORLD_ID, AREA_B),
    ],
  });
  return {
    ...base,
    areas: catalogueOf([
      {
        id: AREA_A,
        worldId: WORLD_ID,
        name: 'CT Area A',
        roomIds: [START_ID, SAME_ID, SNAPSHOT_ID, MARKER_ID, PLAIN_ID],
        startRoomId: START_ID,
        lives: 3,
      },
      {
        id: AREA_B,
        worldId: WORLD_ID,
        name: 'CT Area B',
        roomIds: [CROSSED_ID],
        startRoomId: CROSSED_ID,
        lives: LIVES_ON_ARRIVAL,
      },
    ]),
    rooms: catalogueOf(ctRooms()),
    quizzes: catalogueOf([]),
    puzzles: catalogueOf([]),
  };
}

export interface CtStateOptions {
  readonly roomId?: string;
  readonly flags?: Readonly<Record<string, boolean>>;
  readonly lives?: number;
  readonly inventory?: readonly string[];
  readonly roomInventory?: Readonly<Record<string, readonly string[]>>;
  readonly quizAttempts?: Readonly<Record<string, number>>;
}

export function ctState(options: CtStateOptions = {}): GameState {
  const {
    roomId = START_ID,
    flags: inputFlags = {},
    lives = LIVES_BEFORE,
  } = options;
  const rooms: GameStateDto['rooms'] = Object.fromEntries(
    ALL_ROOM_IDS.map((id) => [
      id,
      { inventory: [...(options.roomInventory?.[id] ?? [])] },
    ]),
  );
  const dto: GameStateDto = makeStateDto({
    player: {
      position: {
        worldId: WORLD_ID,
        areaId: AREA_OF_ROOM[roomId] ?? AREA_A,
        roomId,
      },
      inventory: [...(options.inventory ?? [])],
      lives,
    },
    rooms,
    ...(options.quizAttempts !== undefined && {
      quizAttempts: { ...options.quizAttempts },
    }),
    flags: { ...inputFlags },
    progress: [
      {
        worldId: WORLD_ID,
        areaId: AREA_A,
        visitedRooms: [],
        completedTopics: [],
        earnedScore: 0,
        maxScore: 10,
      },
      {
        worldId: WORLD_ID,
        areaId: AREA_B,
        visitedRooms: [],
        completedTopics: [],
        earnedScore: 0,
        maxScore: 10,
      },
    ],
  });
  return makeRuntimeState(dto);
}

export function worldFor(bundle: ContentBundle): World {
  return createWorld({
    bundle,
    evaluator: createConditionEvaluator(),
    random: new FakeRandom([0]),
  });
}

export function roomEnteredOf(events: readonly GameEvent[]): RoomSummary {
  const event = events.find((candidate) => candidate.type === 'room-entered');
  if (event === undefined || event.type !== 'room-entered') {
    throw new Error('Expected a room-entered event in the batch.');
  }
  return event.room;
}

export function lookMessageOf(
  events: readonly GameEvent[],
): Extract<GameEvent, { type: 'message' }> {
  const event = events.find(
    (candidate) =>
      candidate.type === 'message' && candidate.roomDescription === true,
  );
  if (event === undefined || event.type !== 'message') {
    throw new Error('Expected a room-description message event.');
  }
  return event;
}
