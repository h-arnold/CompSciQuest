// Restrictive room targets for hint ladders (hint-room-targets plan §§2-3, 6;
// docs/developer/hints.md §§2-4 as amended by plan §5). A ladder naming a
// room registered in bundle.rooms is reachable only from its named rooms;
// topic reachability applies only to ladders naming no room. Every bundle
// below registers each targeted room, per HRT-08.
import { describe, expect, it } from 'vitest';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { RoomDefinition } from '../../src/content/RoomDefinition';
import type { Command } from '../../src/core/commands/Command';
import { createEffectApplier } from '../../src/core/effects/EffectApplier';
import type { GameEvent } from '../../src/core/events/GameEvent';
import type { GameStateDto } from '../../src/core/GameState';
import { createHintSystem } from '../../src/core/hints/HintSystem';
import type { HintSequence } from '../../src/core/hints/HintSequence';
import type { Puzzle } from '../../src/core/puzzles/Puzzle';
import { createConditionEvaluator } from '../../src/core/rules/ConditionEvaluator';
import type { TurnContext } from '../../src/core/TurnContext';
import {
  FakeRandom,
  catalogueOf,
  makeBundle,
  makeRuntimeState,
  makeStateDto,
  makeTopic,
} from '../fixtures/persistence';

const ROOM_A = 'room-hint-a';
const ROOM_B = 'room-hint-b';
const ROOM_C = 'room-hint-c';
const GHOST_ROOM = 'room-ghost';
const TOPIC = 'topic-hint-shared';
const TOPIC_ONE = 'topic-hint-one';
const TOPIC_TWO = 'topic-hint-two';
const AUTO_THRESHOLD = 3;

const hintCommand: Command = { kind: 'hint' };
const lookCommand: Command = { kind: 'look' };

function roomsOf(...ids: readonly string[]): readonly RoomDefinition[] {
  return ids.map((id) => ({
    id,
    title: `Fixture room ${id}`,
    description: `A deterministic fixture room ${id}.`,
    exits: [],
    entryEffects: [],
    score: 0,
  }));
}

function ladder(options: {
  readonly id: string;
  readonly targets: readonly string[];
  readonly puzzleId: string;
  readonly text: string;
  readonly autoOfferAfter?: number;
}): HintSequence {
  const sequence: HintSequence = {
    id: options.id,
    targets: options.targets,
    levels: [
      {
        level: 1,
        text: options.text,
        unlock: {
          kind: 'counter-at-least',
          key: `turns-since:${options.puzzleId}`,
          value: 0,
        },
      },
    ],
  };
  return options.autoOfferAfter === undefined
    ? sequence
    : { ...sequence, autoOfferAfter: options.autoOfferAfter };
}

function puzzleFor(id: string, hintId: string): Puzzle {
  return {
    id,
    requirements: [],
    onSolve: [],
    score: 0,
    hintSequenceId: hintId,
    dependsOn: [],
  };
}

function fixtureBundle(options: {
  readonly topics: readonly ReturnType<typeof makeTopic>[];
  readonly rooms: readonly string[];
  readonly hints: readonly HintSequence[];
  readonly puzzles: readonly Puzzle[];
}): ContentBundle {
  return {
    ...makeBundle({ topics: options.topics }),
    rooms: catalogueOf(roomsOf(...options.rooms)),
    hints: catalogueOf(options.hints),
    puzzles: catalogueOf(options.puzzles),
  };
}

function roomState(options: {
  readonly roomId: string;
  readonly counters?: Readonly<Record<string, number>>;
  readonly puzzles?: GameStateDto['puzzles'];
}): ReturnType<typeof makeRuntimeState> {
  return makeRuntimeState(
    makeStateDto({
      player: {
        position: {
          worldId: 'world-stub',
          areaId: 'area-stub',
          roomId: options.roomId,
        },
        inventory: [],
        lives: 3,
      },
      rooms: { [options.roomId]: { inventory: [] } },
      puzzles: options.puzzles ?? {},
      hints: {},
      counters: options.counters ?? {},
    }),
  );
}

function react(
  state: ReturnType<typeof roomState>,
  bundle: ContentBundle,
  command: Command,
): readonly GameEvent[] {
  const random = new FakeRandom();
  const applier = createEffectApplier(state, { random, bundle });
  const hintSystem = createHintSystem({
    bundle,
    evaluator: createConditionEvaluator(),
    applier,
  });
  const context: TurnContext = { turn: 4, state, bundle, random, command };
  return hintSystem.react(context, []);
}

function shownHints(events: readonly GameEvent[]): readonly GameEvent[] {
  return events.filter((event) => event.type === 'hint-shown');
}

function messageTexts(events: readonly GameEvent[]): readonly string[] {
  return events.flatMap((event) =>
    event.type === 'message' ? [event.text] : [],
  );
}

function expectNoHintsAvailable(events: readonly GameEvent[]): void {
  expect(shownHints(events)).toEqual([]);
  expect(
    messageTexts(events).some((text) => /no hints available here/iu.test(text)),
  ).toBe(true);
}

// Two ladders share one topic mapped to both rooms, each room-targeted to a
// different registered room (HRT-01/02 explicit, HRT-09/10/11 automatic).
function sharedRoomBundle(autoOfferAfter?: number): ContentBundle {
  const roomA = ladder({
    id: 'hint-room-a',
    targets: [TOPIC, ROOM_A, 'puzzle-a'],
    puzzleId: 'puzzle-a',
    text: 'Room A ladder clue.',
    ...(autoOfferAfter !== undefined && { autoOfferAfter }),
  });
  const roomB = ladder({
    id: 'hint-room-b',
    targets: [TOPIC, ROOM_B, 'puzzle-b'],
    puzzleId: 'puzzle-b',
    text: 'Room B ladder clue.',
    ...(autoOfferAfter !== undefined && { autoOfferAfter }),
  });
  return fixtureBundle({
    topics: [makeTopic({ id: TOPIC, roomIds: [ROOM_A, ROOM_B] })],
    rooms: [ROOM_A, ROOM_B],
    hints: [roomA, roomB],
    puzzles: [
      puzzleFor('puzzle-a', 'hint-room-a'),
      puzzleFor('puzzle-b', 'hint-room-b'),
    ],
  });
}

describe('restrictive room targets for hint ladders (plan §§2-3, 6)', () => {
  it('HRT-01: hint in room A returns only room A ladder when room B stuck counter is larger', () => {
    const bundle = sharedRoomBundle();
    // HRT-08 precondition: both targeted rooms resolve in bundle.rooms.
    expect(bundle.rooms.getById(ROOM_A)).toBeDefined();
    expect(bundle.rooms.getById(ROOM_B)).toBeDefined();
    const state = roomState({
      roomId: ROOM_A,
      counters: {
        'turns-since:puzzle-a': 2,
        'turns-since:puzzle-b': 9,
      },
      puzzles: {
        'puzzle-a': { phase: 'active' },
        'puzzle-b': { phase: 'active' },
      },
    });

    const events = react(state, bundle, hintCommand);

    expect(shownHints(events)).toEqual([
      {
        type: 'hint-shown',
        hintId: 'hint-room-a',
        level: 1,
        text: 'Room A ladder clue.',
      },
    ]);
    expect(state.hints['hint-room-b']).toBeUndefined();
    expect(state.counters['hints-shown:hint-room-b']).toBeUndefined();
  });

  it('HRT-02: hint in room A returns room A ladder via direct fallback when only room B puzzle is active', () => {
    const bundle = sharedRoomBundle();
    const state = roomState({
      roomId: ROOM_A,
      counters: {
        'turns-since:puzzle-a': 2,
        'turns-since:puzzle-b': 9,
      },
      puzzles: {
        // Not started rather than solved: a solved puzzle-a would now skip the
        // room A ladder in the direct fallback, so this case would no longer
        // exercise that fallback.
        'puzzle-a': { phase: 'unsolved' },
        'puzzle-b': { phase: 'active' },
      },
    });

    const events = react(state, bundle, hintCommand);

    expect(shownHints(events)).toEqual([
      {
        type: 'hint-shown',
        hintId: 'hint-room-a',
        level: 1,
        text: 'Room A ladder clue.',
      },
    ]);
    expect(state.hints['hint-room-b']).toBeUndefined();
    expect(state.counters['hints-shown:hint-room-b']).toBeUndefined();
  });

  it('HRT-03: direct fallback skips a room ladder whose puzzle is solved and returns the next declared ladder', () => {
    const bundle = fixtureBundle({
      topics: [makeTopic({ id: TOPIC, roomIds: [ROOM_A] })],
      rooms: [ROOM_A],
      hints: [
        ladder({
          id: 'hint-first-room',
          targets: [TOPIC, ROOM_A, 'puzzle-first'],
          puzzleId: 'puzzle-first',
          text: 'First room ladder clue.',
        }),
        ladder({
          id: 'hint-second-room',
          targets: [TOPIC, ROOM_A, 'puzzle-second'],
          puzzleId: 'puzzle-second',
          text: 'Second room ladder clue.',
        }),
      ],
      puzzles: [
        puzzleFor('puzzle-first', 'hint-first-room'),
        puzzleFor('puzzle-second', 'hint-second-room'),
      ],
    });
    const state = roomState({
      roomId: ROOM_A,
      puzzles: {
        'puzzle-first': { phase: 'solved' },
        'puzzle-second': { phase: 'unsolved' },
      },
    });

    const events = react(state, bundle, hintCommand);

    expect(shownHints(events)).toEqual([
      {
        type: 'hint-shown',
        hintId: 'hint-second-room',
        level: 1,
        text: 'Second room ladder clue.',
      },
    ]);
    expect(state.hints['hint-first-room']).toBeUndefined();
  });

  it('HRT-04: unregistered ghost room target does not restrict topic reachability', () => {
    const bundle = fixtureBundle({
      topics: [makeTopic({ id: TOPIC, roomIds: [ROOM_A, ROOM_B] })],
      // GHOST_ROOM is deliberately not registered.
      rooms: [ROOM_A, ROOM_B],
      hints: [
        ladder({
          id: 'hint-ghost-room',
          targets: [TOPIC, GHOST_ROOM, 'puzzle-ghost'],
          puzzleId: 'puzzle-ghost',
          text: 'Ghost room ladder clue.',
        }),
      ],
      puzzles: [puzzleFor('puzzle-ghost', 'hint-ghost-room')],
    });
    expect(bundle.rooms.getById(GHOST_ROOM)).toBeUndefined();
    const state = roomState({
      roomId: ROOM_A,
      counters: { 'turns-since:puzzle-ghost': 4 },
      puzzles: { 'puzzle-ghost': { phase: 'active' } },
    });

    const events = react(state, bundle, hintCommand);

    expect(shownHints(events)).toEqual([
      {
        type: 'hint-shown',
        hintId: 'hint-ghost-room',
        level: 1,
        text: 'Ghost room ladder clue.',
      },
    ]);
  });

  it('HRT-05: a ladder naming rooms A and B answers in A and B but not in topic-sharing room C', () => {
    const bundle = fixtureBundle({
      topics: [makeTopic({ id: TOPIC, roomIds: [ROOM_A, ROOM_B, ROOM_C] })],
      rooms: [ROOM_A, ROOM_B, ROOM_C],
      hints: [
        ladder({
          id: 'hint-multi-room',
          targets: [TOPIC, ROOM_A, ROOM_B, 'puzzle-ab'],
          puzzleId: 'puzzle-ab',
          text: 'Multi room ladder clue.',
        }),
      ],
      puzzles: [puzzleFor('puzzle-ab', 'hint-multi-room')],
    });

    for (const roomId of [ROOM_A, ROOM_B]) {
      const state = roomState({
        roomId,
        counters: { 'turns-since:puzzle-ab': 3 },
        puzzles: { 'puzzle-ab': { phase: 'active' } },
      });
      const events = react(state, bundle, hintCommand);
      expect(shownHints(events), `in ${roomId}`).toEqual([
        {
          type: 'hint-shown',
          hintId: 'hint-multi-room',
          level: 1,
          text: 'Multi room ladder clue.',
        },
      ]);
    }

    const roomCState = roomState({
      roomId: ROOM_C,
      counters: { 'turns-since:puzzle-ab': 3 },
      puzzles: { 'puzzle-ab': { phase: 'active' } },
    });
    const roomCEvents = react(roomCState, bundle, hintCommand);
    expectNoHintsAvailable(roomCEvents);
    expect(roomCState.hints['hint-multi-room']).toBeUndefined();
    expect(roomCState.counters['hints-shown:hint-multi-room']).toBeUndefined();
  });

  it('HRT-06: topic fallback skips a ladder room-targeted elsewhere and returns the next topic ladder', () => {
    const topics = [
      makeTopic({ id: TOPIC_ONE, roomIds: [ROOM_A] }),
      makeTopic({ id: TOPIC_TWO, roomIds: [ROOM_A] }),
    ];
    const roomBOnly = ladder({
      id: 'hint-topic-one-room-b',
      targets: [TOPIC_ONE, ROOM_B, 'puzzle-topic-one'],
      puzzleId: 'puzzle-topic-one',
      text: 'Topic one room B ladder clue.',
    });
    const topicTwo = ladder({
      id: 'hint-topic-two',
      targets: [TOPIC_TWO, 'puzzle-topic-two'],
      puzzleId: 'puzzle-topic-two',
      text: 'Topic two ladder clue.',
    });
    const puzzles = [
      puzzleFor('puzzle-topic-one', 'hint-topic-one-room-b'),
      puzzleFor('puzzle-topic-two', 'hint-topic-two'),
    ];
    const phases = {
      'puzzle-topic-one': { phase: 'solved' },
      // Not solved, so the topic-two ladder stays eligible in the fallback.
      'puzzle-topic-two': { phase: 'unsolved' },
    } as const;
    const bundle = fixtureBundle({
      topics,
      rooms: [ROOM_A, ROOM_B],
      hints: [roomBOnly, topicTwo],
      puzzles,
    });
    const state = roomState({ roomId: ROOM_A, puzzles: phases });

    const events = react(state, bundle, hintCommand);

    expect(shownHints(events)).toEqual([
      {
        type: 'hint-shown',
        hintId: 'hint-topic-two',
        level: 1,
        text: 'Topic two ladder clue.',
      },
    ]);
    expect(state.hints['hint-topic-one-room-b']).toBeUndefined();
    expect(state.counters['hints-shown:hint-topic-one-room-b']).toBeUndefined();

    const bundleWithoutTopicTwo = fixtureBundle({
      topics,
      rooms: [ROOM_A, ROOM_B],
      hints: [roomBOnly],
      puzzles,
    });
    const lonelyState = roomState({ roomId: ROOM_A, puzzles: phases });
    const lonelyEvents = react(lonelyState, bundleWithoutTopicTwo, hintCommand);
    expectNoHintsAvailable(lonelyEvents);
    expect(lonelyState.hints['hint-topic-one-room-b']).toBeUndefined();
  });

  it('HRT-07: topic-only ladder still answers in a mapped room when the room-targeted ladder is inactive', () => {
    const bundle = fixtureBundle({
      topics: [makeTopic({ id: TOPIC, roomIds: [ROOM_A, ROOM_B] })],
      rooms: [ROOM_A, ROOM_B],
      hints: [
        ladder({
          id: 'hint-room-b-only',
          targets: [TOPIC, ROOM_B, 'puzzle-b-only'],
          puzzleId: 'puzzle-b-only',
          text: 'Room B only ladder clue.',
        }),
        ladder({
          id: 'hint-topic-only',
          targets: [TOPIC, 'puzzle-topic-only'],
          puzzleId: 'puzzle-topic-only',
          text: 'Topic only ladder clue.',
        }),
      ],
      puzzles: [
        puzzleFor('puzzle-b-only', 'hint-room-b-only'),
        puzzleFor('puzzle-topic-only', 'hint-topic-only'),
      ],
    });
    const state = roomState({
      roomId: ROOM_A,
      counters: { 'turns-since:puzzle-topic-only': 6 },
      puzzles: {
        'puzzle-b-only': { phase: 'solved' },
        'puzzle-topic-only': { phase: 'active' },
      },
    });

    const events = react(state, bundle, hintCommand);

    expect(shownHints(events)).toEqual([
      {
        type: 'hint-shown',
        hintId: 'hint-topic-only',
        level: 1,
        text: 'Topic only ladder clue.',
      },
    ]);
    expect(state.hints['hint-room-b-only']).toBeUndefined();
  });

  it('HRT-09: automatic crossing in another room emits nothing and leaves ladder state unchanged', () => {
    const bundle = sharedRoomBundle(AUTO_THRESHOLD);
    // The counter preset is the exact crossing value HintSystem sees in
    // phase 4, after PuzzleSystem has advanced it during the turn.
    const state = roomState({
      roomId: ROOM_A,
      counters: { 'turns-since:puzzle-b': AUTO_THRESHOLD },
      puzzles: { 'puzzle-b': { phase: 'active' } },
    });

    const events = react(state, bundle, lookCommand);

    expect(shownHints(events)).toEqual([]);
    expect(events.some((event) => event.type === 'hint-penalty-applied')).toBe(
      false,
    );
    expect(state.hints['hint-room-b']).toBeUndefined();
    expect(state.counters['hints-shown:hint-room-b']).toBeUndefined();
    expect(state.puzzles['puzzle-b']?.phase).toBe('active');
  });

  it('HRT-10: crossing missed in another room is not deferred on later arrival in its own room', () => {
    const bundle = sharedRoomBundle(AUTO_THRESHOLD);
    const crossingState = roomState({
      roomId: ROOM_A,
      counters: { 'turns-since:puzzle-b': AUTO_THRESHOLD },
      puzzles: { 'puzzle-b': { phase: 'active' } },
    });
    expect(shownHints(react(crossingState, bundle, lookCommand))).toEqual([]);

    // A later turn in room B: the counter has advanced past the threshold
    // and the missed crossing emitted nothing, so no offer is queued.
    const laterState = roomState({
      roomId: ROOM_B,
      counters: { 'turns-since:puzzle-b': AUTO_THRESHOLD + 1 },
      puzzles: { 'puzzle-b': { phase: 'active' } },
    });
    const laterEvents = react(laterState, bundle, lookCommand);

    expect(shownHints(laterEvents)).toEqual([]);
    expect(laterState.hints['hint-room-b']).toBeUndefined();
    expect(laterState.counters['hints-shown:hint-room-b']).toBeUndefined();
    expect(laterState.puzzles['puzzle-b']?.phase).toBe('active');
  });

  it('HRT-11: automatic crossing in the ladder own room fires level 1', () => {
    const bundle = sharedRoomBundle(AUTO_THRESHOLD);
    const state = roomState({
      roomId: ROOM_B,
      counters: { 'turns-since:puzzle-b': AUTO_THRESHOLD },
      puzzles: { 'puzzle-b': { phase: 'active' } },
    });

    const events = react(state, bundle, lookCommand);

    expect(shownHints(events)).toEqual([
      {
        type: 'hint-shown',
        hintId: 'hint-room-b',
        level: 1,
        text: 'Room B ladder clue.',
      },
    ]);
    expect(state.hints['hint-room-b']).toEqual({
      levelsShown: [1],
      lastShownTurn: state.turn,
    });
    expect(state.counters['hints-shown:hint-room-b']).toBe(1);
    expect(state.hints['hint-room-a']).toBeUndefined();
  });
});
