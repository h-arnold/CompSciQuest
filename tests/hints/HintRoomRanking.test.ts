// Red guard for hints.md §3 room step: within the current room, the active
// stalled puzzle with the largest stuck counter takes precedence over the
// room/topic fallback, regardless of bundle declaration order.
import { describe, expect, it } from 'vitest';
import type { ContentBundle } from '../../src/content/ContentBundle';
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

const ROOM = 'room-hint-hall';
const TOPIC = 'topic-hint-hall';

const FIRST_LADDER: HintSequence = {
  id: 'hint-first',
  targets: [TOPIC, ROOM, 'puzzle-first'],
  levels: [
    {
      level: 1,
      text: 'First ladder clue.',
      unlock: {
        kind: 'counter-at-least',
        key: 'turns-since:puzzle-first',
        value: 0,
      },
    },
  ],
};

const SECOND_LADDER: HintSequence = {
  id: 'hint-second',
  targets: [TOPIC, ROOM, 'puzzle-second'],
  levels: [
    {
      level: 1,
      text: 'Second ladder clue.',
      unlock: {
        kind: 'counter-at-least',
        key: 'turns-since:puzzle-second',
        value: 0,
      },
    },
  ],
};

const FIRST_PUZZLE: Puzzle = {
  id: 'puzzle-first',
  requirements: [],
  onSolve: [],
  score: 0,
  hintSequenceId: 'hint-first',
  dependsOn: [],
};

const SECOND_PUZZLE: Puzzle = {
  id: 'puzzle-second',
  requirements: [],
  onSolve: [],
  score: 0,
  hintSequenceId: 'hint-second',
  dependsOn: [],
};

// An exhausted ladder still competes through the room's mapped topic, while the
// room ladder has one level left to show (hints.md §3: the exhausted reply is
// reserved for a ladder whose levels have all been shown). The puzzle ID is in
// `targets` because `sequenceForRoom()` reaches a ladder through
// `sequenceForTarget()`; a ladder tied only by the puzzle's `hintSequenceId`
// never enters the counter competition.
const EXHAUSTED_LADDER: HintSequence = {
  id: 'hint-exhausted',
  targets: [TOPIC, 'puzzle-exhausted'],
  levels: [
    {
      level: 1,
      text: 'Exhausted ladder clue.',
      unlock: {
        kind: 'counter-at-least',
        key: 'turns-since:puzzle-exhausted',
        value: 0,
      },
    },
  ],
};

const ROOM_LADDER: HintSequence = {
  id: 'hint-room',
  targets: [TOPIC, ROOM, 'puzzle-room'],
  levels: [
    {
      level: 1,
      text: 'Room ladder clue.',
      unlock: {
        kind: 'counter-at-least',
        key: 'turns-since:puzzle-room',
        value: 0,
      },
    },
  ],
};

const EXHAUSTED_PUZZLE: Puzzle = {
  id: 'puzzle-exhausted',
  requirements: [],
  onSolve: [],
  score: 0,
  hintSequenceId: 'hint-exhausted',
  dependsOn: [],
};

const ROOM_PUZZLE: Puzzle = {
  id: 'puzzle-room',
  requirements: [],
  onSolve: [],
  score: 0,
  hintSequenceId: 'hint-room',
  dependsOn: [],
};

// w7-boole-room-tier: the room topic fallback is the ladder reachable only
// through the room's mapped spec topic. A ladder that explicitly targets the
// room ID outranks it, while availability stays ahead of both (hints.md §3).
const TOPIC_TIER_LADDER: HintSequence = {
  id: 'hint-topic-tier',
  targets: [TOPIC, 'puzzle-topic-tier'],
  levels: [
    {
      level: 1,
      text: 'Topic tier clue.',
      unlock: {
        kind: 'counter-at-least',
        key: 'turns-since:puzzle-topic-tier',
        value: 0,
      },
    },
  ],
};

const ROOM_TIER_LADDER: HintSequence = {
  id: 'hint-room-tier',
  targets: [TOPIC, ROOM, 'puzzle-room-tier'],
  levels: [
    {
      level: 1,
      text: 'Room tier clue.',
      unlock: {
        kind: 'counter-at-least',
        key: 'turns-since:puzzle-room-tier',
        value: 0,
      },
    },
  ],
};

const TOPIC_TIER_PUZZLE: Puzzle = {
  id: 'puzzle-topic-tier',
  requirements: [],
  onSolve: [],
  score: 0,
  hintSequenceId: 'hint-topic-tier',
  dependsOn: [],
};

const ROOM_TIER_PUZZLE: Puzzle = {
  id: 'puzzle-room-tier',
  requirements: [],
  onSolve: [],
  score: 0,
  hintSequenceId: 'hint-room-tier',
  dependsOn: [],
};

// HRT-08: register the targeted room so the restrictive predicate resolves
// it through bundle.rooms instead of passing through the topic branch.
function hintHallRooms(): ContentBundle['rooms'] {
  return catalogueOf([
    {
      id: ROOM,
      title: 'Hint hall fixture room',
      description: 'A deterministic fixture room.',
      exits: [],
      entryEffects: [],
      score: 0,
    },
  ]);
}

function hintBundle(): ContentBundle {
  return {
    ...makeBundle({
      topics: [makeTopic({ id: TOPIC, roomIds: [ROOM] })],
    }),
    rooms: hintHallRooms(),
    hints: catalogueOf([FIRST_LADDER, SECOND_LADDER]),
    puzzles: catalogueOf([FIRST_PUZZLE, SECOND_PUZZLE]),
  };
}

function hintState(options: {
  readonly counters: Readonly<Record<string, number>>;
  readonly puzzles?: GameStateDto['puzzles'];
  readonly hints?: GameStateDto['hints'];
}): ReturnType<typeof makeRuntimeState> {
  return makeRuntimeState(
    makeStateDto({
      player: {
        position: {
          worldId: 'world-stub',
          areaId: 'area-stub',
          roomId: ROOM,
        },
        inventory: [],
        lives: 3,
      },
      puzzles: options.puzzles ?? {
        'puzzle-first': { phase: 'active' },
        'puzzle-second': { phase: 'active' },
      },
      hints: options.hints ?? {},
      counters: options.counters,
    }),
  );
}

function shadowingBundle(): ContentBundle {
  return {
    ...makeBundle({
      topics: [makeTopic({ id: TOPIC, roomIds: [ROOM] })],
    }),
    rooms: hintHallRooms(),
    hints: catalogueOf([EXHAUSTED_LADDER, ROOM_LADDER]),
    puzzles: catalogueOf([EXHAUSTED_PUZZLE, ROOM_PUZZLE]),
  };
}

// The topic-only ladder is declared first so a fix that only reorders the
// bundle cannot pass the room-tier test.
function tierBundle(): ContentBundle {
  return {
    ...makeBundle({
      topics: [makeTopic({ id: TOPIC, roomIds: [ROOM] })],
    }),
    rooms: hintHallRooms(),
    hints: catalogueOf([TOPIC_TIER_LADDER, ROOM_TIER_LADDER]),
    puzzles: catalogueOf([TOPIC_TIER_PUZZLE, ROOM_TIER_PUZZLE]),
  };
}

function requestHint(
  state: ReturnType<typeof hintState>,
  bundle: ContentBundle = hintBundle(),
): readonly GameEvent[] {
  const random = new FakeRandom();
  const applier = createEffectApplier(state, { random, bundle });
  const hintSystem = createHintSystem({
    bundle,
    evaluator: createConditionEvaluator(),
    applier,
  });
  const command: Command = { kind: 'hint' };
  const context: TurnContext = {
    turn: 4,
    state,
    bundle,
    random,
    command,
  };
  return hintSystem.react(context, []);
}

function shownHints(events: readonly GameEvent[]): readonly GameEvent[] {
  return events.filter((event) => event.type === 'hint-shown');
}

describe('room hint ranking (hints.md §3)', () => {
  it('w7-hint-room-ranking: the active stalled puzzle with the larger stuck counter wins over declaration order', () => {
    const state = hintState({
      counters: {
        'turns-since:puzzle-first': 2,
        'turns-since:puzzle-second': 5,
      },
    });
    const events = requestHint(state);

    expect(shownHints(events)).toEqual([
      {
        type: 'hint-shown',
        hintId: 'hint-second',
        level: 1,
        text: 'Second ladder clue.',
      },
    ]);
    // The losing ladder is untouched: no level recorded and no counter.
    expect(state.hints['hint-first']).toBeUndefined();
    expect(state.counters['hints-shown:hint-first']).toBeUndefined();
  });

  it('w7-hint-room-ranking control: swapped stuck counters deliver the other ladder, so ranking is by counter', () => {
    const state = hintState({
      counters: {
        'turns-since:puzzle-first': 5,
        'turns-since:puzzle-second': 2,
      },
    });
    const events = requestHint(state);

    expect(shownHints(events)).toEqual([
      {
        type: 'hint-shown',
        hintId: 'hint-first',
        level: 1,
        text: 'First ladder clue.',
      },
    ]);
  });

  it('w7-hint-room-ranking: equal stuck counters keep the first declared room-targeted ladder', () => {
    // Pins the strict `>` in shouldReplace(): with `>=` the second ladder would
    // replace the first when both are room-targeted, available and tied.
    const state = hintState({
      counters: {
        'turns-since:puzzle-first': 5,
        'turns-since:puzzle-second': 5,
      },
    });
    const events = requestHint(state);

    expect(shownHints(events)).toEqual([
      {
        type: 'hint-shown',
        hintId: 'hint-first',
        level: 1,
        text: 'First ladder clue.',
      },
    ]);
  });

  it('w7-hint-room-ranking control: with no active puzzle evidence, declaration order still breaks the room tie', () => {
    // Both puzzles not started: a solved ladder would be skipped in the direct
    // fallback, so the declaration-order tie would never be reached.
    const state = hintState({
      counters: {},
      puzzles: {
        'puzzle-first': { phase: 'unsolved' },
        'puzzle-second': { phase: 'unsolved' },
      },
    });
    const events = requestHint(state);

    expect(shownHints(events)).toEqual([
      {
        type: 'hint-shown',
        hintId: 'hint-first',
        level: 1,
        text: 'First ladder clue.',
      },
    ]);
  });

  it('w7-hint-room-ranking: a fully shown ladder does not shadow one with a level left to show', () => {
    // The exhausted ladder is reachable without a room target and has the
    // larger stuck counter, but every one of its levels is already shown.
    const state = hintState({
      counters: {
        'turns-since:puzzle-exhausted': 20,
        'turns-since:puzzle-room': 4,
      },
      puzzles: {
        'puzzle-exhausted': { phase: 'active' },
        'puzzle-room': { phase: 'active' },
      },
      hints: {
        'hint-exhausted': { levelsShown: [1] },
      },
    });
    const events = requestHint(state, shadowingBundle());

    expect(shownHints(events)).toEqual([
      {
        type: 'hint-shown',
        hintId: 'hint-room',
        level: 1,
        text: 'Room ladder clue.',
      },
    ]);
  });

  it('w7-hint-room-ranking control: exhaustion is demoted, not deleted, when every ladder is shown', () => {
    const state = hintState({
      counters: {
        'turns-since:puzzle-exhausted': 20,
        'turns-since:puzzle-room': 4,
      },
      puzzles: {
        'puzzle-exhausted': { phase: 'active' },
        'puzzle-room': { phase: 'active' },
      },
      hints: {
        'hint-exhausted': { levelsShown: [1] },
        'hint-room': { levelsShown: [1] },
      },
    });
    const events = requestHint(state, shadowingBundle());

    expect(shownHints(events)).toEqual([]);
    expect(events).toContainEqual({
      type: 'message',
      text: 'There is nothing more to suggest just now.',
    });
  });

  it('w7-boole-room-tier: a ladder targeting the room ID outranks a topic-only ladder with a larger counter', () => {
    const state = hintState({
      counters: {
        'turns-since:puzzle-room-tier': 4,
        'turns-since:puzzle-topic-tier': 20,
      },
      puzzles: {
        'puzzle-room-tier': { phase: 'active' },
        'puzzle-topic-tier': { phase: 'active' },
      },
    });
    const events = requestHint(state, tierBundle());

    expect(shownHints(events)).toEqual([
      {
        type: 'hint-shown',
        hintId: 'hint-room-tier',
        level: 1,
        text: 'Room tier clue.',
      },
    ]);
  });

  it('w7-boole-room-tier control: the topic-only ladder still answers when the room-targeted ladder is not active', () => {
    const state = hintState({
      counters: { 'turns-since:puzzle-topic-tier': 20 },
      puzzles: {
        'puzzle-room-tier': { phase: 'solved' },
        'puzzle-topic-tier': { phase: 'active' },
      },
    });
    const events = requestHint(state, tierBundle());

    expect(shownHints(events)).toEqual([
      {
        type: 'hint-shown',
        hintId: 'hint-topic-tier',
        level: 1,
        text: 'Topic tier clue.',
      },
    ]);
  });

  it('w7-boole-room-tier guard: an exhausted room-targeted ladder does not shadow an available topic-only ladder', () => {
    // The room-targeted ladder has the larger counter but every level shown.
    const state = hintState({
      counters: {
        'turns-since:puzzle-room-tier': 20,
        'turns-since:puzzle-topic-tier': 4,
      },
      puzzles: {
        'puzzle-room-tier': { phase: 'active' },
        'puzzle-topic-tier': { phase: 'active' },
      },
      hints: {
        'hint-room-tier': { levelsShown: [1] },
      },
    });
    const events = requestHint(state, tierBundle());

    expect(shownHints(events)).toEqual([
      {
        type: 'hint-shown',
        hintId: 'hint-topic-tier',
        level: 1,
        text: 'Topic tier clue.',
      },
    ]);
  });
});
