// Solved-puzzle skip in the bare `hint` fallbacks (hints.md §3, as amended by
// the hint-fallback-solved slice). A ladder bound to a puzzle whose persisted
// phase is 'solved' is skipped in the direct room fallback and in every topic
// fallback candidate; an 'unsolved', 'active' or absent puzzle record stays
// eligible. A ladder is bound to a puzzle when the puzzle's hintSequenceId
// equals the ladder id or the ladder's targets include the puzzle id.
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
const TOPIC_ONE = 'topic-hint-one';
const TOPIC_TWO = 'topic-hint-two';

const hintCommand: Command = { kind: 'hint' };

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
}): HintSequence {
  return {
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
      counters: {},
    }),
  );
}

function react(
  state: ReturnType<typeof roomState>,
  bundle: ContentBundle,
): readonly GameEvent[] {
  const random = new FakeRandom();
  const applier = createEffectApplier(state, { random, bundle });
  const hintSystem = createHintSystem({
    bundle,
    evaluator: createConditionEvaluator(),
    applier,
  });
  const context: TurnContext = {
    turn: 4,
    state,
    bundle,
    random,
    command: hintCommand,
  };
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

describe('solved-puzzle skip in the bare hint fallbacks (hints.md §3)', () => {
  it('HRT-28: direct room fallback skips every room ladder bound to a solved puzzle', () => {
    const bundle = fixtureBundle({
      // No spec topic is mapped to ROOM_A, so only the direct fallback can answer.
      topics: [],
      rooms: [ROOM_A],
      hints: [
        ladder({
          id: 'hint-solved-first',
          targets: [ROOM_A, 'puzzle-solved-first'],
          puzzleId: 'puzzle-solved-first',
          text: 'Solved first ladder clue.',
        }),
        ladder({
          id: 'hint-solved-second',
          targets: [ROOM_A, 'puzzle-solved-second'],
          puzzleId: 'puzzle-solved-second',
          text: 'Solved second ladder clue.',
        }),
      ],
      puzzles: [
        puzzleFor('puzzle-solved-first', 'hint-solved-first'),
        puzzleFor('puzzle-solved-second', 'hint-solved-second'),
      ],
    });
    const state = roomState({
      roomId: ROOM_A,
      puzzles: {
        'puzzle-solved-first': { phase: 'solved' },
        'puzzle-solved-second': { phase: 'solved' },
      },
    });

    const events = react(state, bundle);

    expect(shownHints(events)).toEqual([]);
    expect(messageTexts(events)).toContain('No hints available here.');
    expect(state.hints['hint-solved-first']).toBeUndefined();
    expect(state.hints['hint-solved-second']).toBeUndefined();
    expect(state.counters['hints-shown:hint-solved-first']).toBeUndefined();
    expect(state.counters['hints-shown:hint-solved-second']).toBeUndefined();
  });

  it('HRT-29: direct room fallback keeps an unsolved room ladder declared before a solved one', () => {
    const bundle = fixtureBundle({
      topics: [],
      rooms: [ROOM_A],
      hints: [
        ladder({
          id: 'hint-unsolved-room',
          targets: [ROOM_A, 'puzzle-unsolved-room'],
          puzzleId: 'puzzle-unsolved-room',
          text: 'Unsolved room ladder clue.',
        }),
        ladder({
          id: 'hint-solved-room',
          targets: [ROOM_A, 'puzzle-solved-room'],
          puzzleId: 'puzzle-solved-room',
          text: 'Solved room ladder clue.',
        }),
      ],
      puzzles: [
        puzzleFor('puzzle-unsolved-room', 'hint-unsolved-room'),
        puzzleFor('puzzle-solved-room', 'hint-solved-room'),
      ],
    });
    const state = roomState({
      roomId: ROOM_A,
      puzzles: {
        'puzzle-unsolved-room': { phase: 'unsolved' },
        'puzzle-solved-room': { phase: 'solved' },
      },
    });

    const events = react(state, bundle);

    expect(shownHints(events)).toEqual([
      {
        type: 'hint-shown',
        hintId: 'hint-unsolved-room',
        level: 1,
        text: 'Unsolved room ladder clue.',
      },
    ]);
    expect(state.hints['hint-solved-room']).toBeUndefined();
    expect(state.counters['hints-shown:hint-solved-room']).toBeUndefined();
  });

  it('HRT-30: topic fallback skips a solved topic ladder and answers with the next topic', () => {
    const bundle = fixtureBundle({
      topics: [
        makeTopic({ id: TOPIC_ONE, roomIds: [ROOM_A] }),
        makeTopic({ id: TOPIC_TWO, roomIds: [ROOM_A] }),
      ],
      rooms: [ROOM_A],
      hints: [
        ladder({
          id: 'hint-topic-one',
          targets: [TOPIC_ONE, 'puzzle-topic-one'],
          puzzleId: 'puzzle-topic-one',
          text: 'Topic one ladder clue.',
        }),
        ladder({
          id: 'hint-topic-two',
          targets: [TOPIC_TWO, 'puzzle-topic-two'],
          puzzleId: 'puzzle-topic-two',
          text: 'Topic two ladder clue.',
        }),
      ],
      puzzles: [
        puzzleFor('puzzle-topic-one', 'hint-topic-one'),
        puzzleFor('puzzle-topic-two', 'hint-topic-two'),
      ],
    });
    // No ladder names ROOM_A, so only the per-topic fallback can answer.
    const state = roomState({
      roomId: ROOM_A,
      puzzles: {
        'puzzle-topic-one': { phase: 'solved' },
        'puzzle-topic-two': { phase: 'unsolved' },
      },
    });

    const events = react(state, bundle);

    expect(shownHints(events)).toEqual([
      {
        type: 'hint-shown',
        hintId: 'hint-topic-two',
        level: 1,
        text: 'Topic two ladder clue.',
      },
    ]);
    expect(state.hints['hint-topic-one']).toBeUndefined();
    expect(state.counters['hints-shown:hint-topic-one']).toBeUndefined();
  });

  it('HRT-31: a ladder bound only by hintSequenceId is skipped when its puzzle is solved', () => {
    const bundle = fixtureBundle({
      topics: [],
      rooms: [ROOM_A],
      hints: [
        ladder({
          id: 'hint-sequence-bound',
          // The ladder does not target the puzzle id; only hintSequenceId
          // binds the two together.
          targets: [ROOM_A],
          puzzleId: 'puzzle-sequence-bound',
          text: 'Sequence-bound ladder clue.',
        }),
      ],
      puzzles: [puzzleFor('puzzle-sequence-bound', 'hint-sequence-bound')],
    });
    const state = roomState({
      roomId: ROOM_A,
      puzzles: { 'puzzle-sequence-bound': { phase: 'solved' } },
    });

    const events = react(state, bundle);

    expect(shownHints(events)).toEqual([]);
    expect(messageTexts(events)).toContain('No hints available here.');
    expect(state.hints['hint-sequence-bound']).toBeUndefined();
    expect(state.counters['hints-shown:hint-sequence-bound']).toBeUndefined();
  });

  it('HRT-32: a ladder bound only by targets is skipped when its puzzle is solved', () => {
    const bundle = fixtureBundle({
      topics: [],
      rooms: [ROOM_A],
      hints: [
        ladder({
          id: 'hint-targets-bound',
          targets: [ROOM_A, 'puzzle-targets-bound'],
          puzzleId: 'puzzle-targets-bound',
          text: 'Targets-bound ladder clue.',
        }),
        ladder({
          id: 'hint-other-owner',
          // The puzzle declares this ladder instead, so only targets bind the
          // ladder above. This one is unreachable from ROOM_A.
          targets: [],
          puzzleId: 'puzzle-other',
          text: 'Other owner ladder clue.',
        }),
      ],
      puzzles: [puzzleFor('puzzle-targets-bound', 'hint-other-owner')],
    });
    const state = roomState({
      roomId: ROOM_A,
      puzzles: { 'puzzle-targets-bound': { phase: 'solved' } },
    });

    const events = react(state, bundle);

    expect(shownHints(events)).toEqual([]);
    expect(messageTexts(events)).toContain('No hints available here.');
    expect(state.hints['hint-targets-bound']).toBeUndefined();
    expect(state.counters['hints-shown:hint-targets-bound']).toBeUndefined();
  });

  it('HRT-33: a ladder bound to no puzzle still answers the fallback', () => {
    const bundle = fixtureBundle({
      topics: [],
      rooms: [ROOM_A],
      hints: [
        ladder({
          id: 'hint-unbound-room',
          // No puzzle declares this ladder and it targets no puzzle id.
          targets: [ROOM_A],
          puzzleId: 'puzzle-unbound',
          text: 'Unbound ladder clue.',
        }),
      ],
      puzzles: [],
    });
    const state = roomState({ roomId: ROOM_A });

    const events = react(state, bundle);

    expect(shownHints(events)).toEqual([
      {
        type: 'hint-shown',
        hintId: 'hint-unbound-room',
        level: 1,
        text: 'Unbound ladder clue.',
      },
    ]);
    expect(state.hints['hint-unbound-room']?.levelsShown).toEqual([1]);
    expect(state.counters['hints-shown:hint-unbound-room']).toBe(1);
  });
});
