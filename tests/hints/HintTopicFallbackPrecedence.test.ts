// HRT-06 refinement (review finding 1): within one topic, the topic
// fallback tries the ladder whose id equals the topic id first
// (getById-first, as sequenceForTarget resolved before the room-target
// predicate), then targets-matching ladders in declaration order, each
// under the restrictive predicate, continuing within the topic past a
// failing candidate before moving to the next topic (plan §3 point 3;
// docs/developer/hints.md §§2-3). Every targeted room is registered via
// catalogueOf in fixtureBundle (HRT-08). Puzzles are solved and no ladder
// names ROOM_A, so neither the candidate loop nor the direct room
// fallback answers and only the topic fallback is exercised.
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
const TOPIC = 'topic-hint-shared';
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

// A ladder for one topic: targets are [topic, puzzleId], optionally with a
// registered room target between them.
function topicLadder(
  id: string,
  topic: string,
  puzzleId: string,
  text: string,
  roomTarget?: string,
): HintSequence {
  const targets =
    roomTarget === undefined
      ? [topic, puzzleId]
      : [topic, roomTarget, puzzleId];
  return ladder({ id, targets, puzzleId, text });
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

describe('topic fallback precedence within a topic (HRT-06 refinement)', () => {
  it('HRT-06: topic fallback prefers id-match ladder over earlier targets-match ladder', () => {
    const bundle = fixtureBundle({
      topics: [makeTopic({ id: TOPIC, roomIds: [ROOM_A] })],
      rooms: [ROOM_A, ROOM_B],
      hints: [
        topicLadder(
          'hint-earlier-targets',
          TOPIC,
          'puzzle-earlier-targets',
          'Earlier targets-match ladder clue.',
        ),
        topicLadder(TOPIC, TOPIC, 'puzzle-id-match', 'Id-match ladder clue.'),
      ],
      puzzles: [
        puzzleFor('puzzle-earlier-targets', 'hint-earlier-targets'),
        puzzleFor('puzzle-id-match', TOPIC),
      ],
    });
    const state = roomState({
      roomId: ROOM_A,
      puzzles: {
        'puzzle-earlier-targets': { phase: 'solved' },
        // Not solved: a solved id-match ladder would be skipped too, leaving
        // the topic with no passing candidate.
        'puzzle-id-match': { phase: 'unsolved' },
      },
    });

    const events = react(state, bundle);

    expect(shownHints(events)).toEqual([
      {
        type: 'hint-shown',
        hintId: TOPIC,
        level: 1,
        text: 'Id-match ladder clue.',
      },
    ]);
    expect(state.hints['hint-earlier-targets']).toBeUndefined();
    expect(state.counters['hints-shown:hint-earlier-targets']).toBeUndefined();
  });

  it('HRT-06: topic fallback continues within topic past failing id-match ladder', () => {
    const bundle = fixtureBundle({
      topics: [
        makeTopic({ id: TOPIC_ONE, roomIds: [ROOM_A] }),
        makeTopic({ id: TOPIC_TWO, roomIds: [ROOM_A] }),
      ],
      rooms: [ROOM_A, ROOM_B],
      hints: [
        topicLadder(
          TOPIC_ONE,
          TOPIC_ONE,
          'puzzle-id-match-elsewhere',
          'Id-match ladder clue.',
          ROOM_B,
        ),
        topicLadder(
          'hint-topic-one-targets',
          TOPIC_ONE,
          'puzzle-topic-one-targets',
          'Topic one targets-match ladder clue.',
        ),
        topicLadder(
          'hint-topic-two',
          TOPIC_TWO,
          'puzzle-topic-two',
          'Topic two ladder clue.',
        ),
      ],
      puzzles: [
        puzzleFor('puzzle-id-match-elsewhere', TOPIC_ONE),
        puzzleFor('puzzle-topic-one-targets', 'hint-topic-one-targets'),
        puzzleFor('puzzle-topic-two', 'hint-topic-two'),
      ],
    });
    // HRT-08 precondition: the id-match ladder room target resolves, so
    // the ladder is restrictive and unreachable from ROOM_A.
    expect(bundle.rooms.getById(ROOM_B)).toBeDefined();
    const state = roomState({
      roomId: ROOM_A,
      puzzles: {
        'puzzle-id-match-elsewhere': { phase: 'solved' },
        // Not solved: the targets-match ladder is now the answer.
        'puzzle-topic-one-targets': { phase: 'unsolved' },
        // Guard: if the topic fallback did not stop at topic one, the solved
        // topic-two ladder would be skipped and no hint shown at all.
        'puzzle-topic-two': { phase: 'solved' },
      },
    });

    const events = react(state, bundle);

    expect(shownHints(events)).toEqual([
      {
        type: 'hint-shown',
        hintId: 'hint-topic-one-targets',
        level: 1,
        text: 'Topic one targets-match ladder clue.',
      },
    ]);
    expect(state.hints[TOPIC_ONE]).toBeUndefined();
    expect(state.counters[`hints-shown:${TOPIC_ONE}`]).toBeUndefined();
    expect(state.hints['hint-topic-two']).toBeUndefined();
  });
});
