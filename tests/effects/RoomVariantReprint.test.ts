// Red tests for the current-room description reprint (branch matrix
// ROOM-VARIANT-REPRINT-01 rows -01..-05; -06 is browser-only). Contract:
// docs/feature-plans/first-steps-guidance.md §Content: room guidance blocks
// L38-43 and §Stale block after a flag change (2026-12-09) L1018-1028;
// docs/developer/application-and-ui.md §6 L925-936, §6.1 L1117-1135, §9
// L1862-1891; docs/developer/shared-rules.md §3 L61-142 and §5 L180-305;
// docs/feature-plans/conditional-text.md §Runtime contract L82-101 and
// §Selection L135-175. Every collaborator is an in-memory fixture; no browser
// storage, wall clock, Math.random, network or file system is read.
import { describe, expect, it } from 'vitest';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import type { RoomDefinition } from '../../src/content/RoomDefinition';
import type { Quiz } from '../../src/core/combat/Quiz';
import { lookHandler } from '../../src/core/commands/verbs/worldHandlers';
import { createEffectApplier } from '../../src/core/effects/EffectApplier';
import type { Effect } from '../../src/core/effects/Effect';
import type { GameEvent } from '../../src/core/events/GameEvent';
import type { GameState } from '../../src/core/GameState';
import { activeTopicsFor } from '../../src/core/npcs/TopicMenu';
import type { Puzzle } from '../../src/core/puzzles/Puzzle';
import type { Condition } from '../../src/core/rules/Condition';
import type { TurnContext } from '../../src/core/TurnContext';
import { formatEvent } from '../../src/ui/formatEvent';
import {
  authoredBundle,
  authoredGame,
  authoredState,
} from '../fixtures/authored';
import {
  FIRST_ACTOR_ID,
  FIRST_ALIAS,
  sessionBundle,
  sessionGame,
  sessionState,
} from '../fixtures/conversationSession';
import { topic } from '../fixtures/npcs';
import { catalogueOf, FakeRandom, makeTopic } from '../fixtures/persistence';

type RoomMessage = Extract<GameEvent, { type: 'message' }>;

// Fixture ids are deliberately unlike the arrival example so the generality
// row cannot pass by recognising an authored room, flag, topic or alias.
const RVR_WORLD = 'world-rvr';
const RVR_AREA = 'area-rvr';
const CURRENT_ROOM = 'room-rvr-registry';
const OTHER_ROOM = 'room-rvr-store';
const SELECT_FLAG = 'rvr-select-flag';
const OTHER_FLAG = 'rvr-other-flag';
const UNRELATED_FLAG = 'rvr-unrelated-flag';
const ABSENT_FLAG = 'rvr-absent-flag';
const LEDGER_ID = 'rvr-ledger';
const TOPIC_ID = 'topic-rvr-select';
const IDLE_TOPIC_ID = 'topic-rvr-idle';
const IDLE_REPLY = 'The clerk waits for a question.';
const SPEC_TOPIC = makeTopic(
  { id: 'topic-rvr-spec' },
  RVR_WORLD,
  RVR_AREA,
).topic;
const REPLY = 'The clerk notes the route on the counter.';
const DEFAULT_DESCRIPTION = 'The registry counter is unmarked.';
const VARIANT_DESCRIPTION = `The registry counter carries the \${item:${LEDGER_ID}}.`;
const OTHER_DEFAULT_DESCRIPTION = 'The store is empty.';
const OTHER_VARIANT_DESCRIPTION = `The store opens with a \${item:${LEDGER_ID}} inside.`;

// ROOM-VARIANT-REPRINT-02 fixture facts. None matches an authored arrival or
// ward ID, so a reprint cannot pass by recognising a content ID.
const WEIGHT_ID = 'rvr-counter-weight';
const STAMP_ID = 'rvr-spare-stamp';
const QUIZ_ID = 'rvr-check-one';
const PUZZLE_ID = 'rvr-latch-one';
const QUIZ_FLAG = `quiz-passed:${QUIZ_ID}`;

const LEDGER: ItemDefinition = {
  id: LEDGER_ID,
  name: 'Ledger',
  aliases: [],
  portable: true,
  description: 'A small ledger.',
  initialRoom: CURRENT_ROOM,
};

function factItem(id: string): ItemDefinition {
  return {
    id,
    name: id,
    aliases: [],
    portable: true,
    description: id,
    initialRoom: CURRENT_ROOM,
  };
}
const WEIGHT = factItem(WEIGHT_ID);
const STAMP = factItem(STAMP_ID);
const PASSED_QUIZ: Quiz = {
  id: QUIZ_ID,
  actorId: FIRST_ACTOR_ID,
  topicId: TOPIC_ID,
  score: 0,
  questionIds: [],
  passMark: 1,
  onPass: [],
  onFail: [],
};
const LATCH_PUZZLE: Puzzle = {
  id: PUZZLE_ID,
  requirements: [],
  onSolve: [],
  score: 0,
  dependsOn: [],
};

function flagSetWhen(flag: string): Condition {
  return { kind: 'flag-set', flag };
}

function reprintRooms(
  currentWhen: Condition,
  otherWhen: Condition = flagSetWhen(OTHER_FLAG),
): readonly RoomDefinition[] {
  return [
    {
      id: CURRENT_ROOM,
      title: 'Registry',
      description: {
        default: DEFAULT_DESCRIPTION,
        variants: [{ when: currentWhen, text: VARIANT_DESCRIPTION }],
      },
      exits: [
        { direction: 'north', targetRoomId: OTHER_ROOM, preconditions: [] },
      ],
      entryEffects: [],
      score: 0,
    },
    {
      id: OTHER_ROOM,
      title: 'Store',
      description: {
        default: OTHER_DEFAULT_DESCRIPTION,
        variants: [{ when: otherWhen, text: OTHER_VARIANT_DESCRIPTION }],
      },
      exits: [
        { direction: 'south', targetRoomId: CURRENT_ROOM, preconditions: [] },
      ],
      entryEffects: [],
      score: 0,
    },
  ];
}

function reprintBundle(currentWhen: Condition, flag: string): ContentBundle {
  const base = sessionBundle({
    topics: [
      // A non-default topic so the idle `talk-to` turn cannot consume it.
      topic({
        id: TOPIC_ID,
        match: { kind: 'askTell', objectIds: [LEDGER_ID] },
        responses: [REPLY],
        strategy: { kind: 'once' },
        effects: [{ kind: 'set-flag', flag, value: true }],
      }),
      // The idle opener. Empty effects keep it from changing the fixture state.
      topic({
        id: IDLE_TOPIC_ID,
        match: { kind: 'askTell', objectIds: [] },
        responses: [IDLE_REPLY],
        strategy: { kind: 'sequence' },
      }),
    ],
    items: [LEDGER],
  });
  return {
    ...base,
    worlds: catalogueOf([
      {
        id: RVR_WORLD,
        name: 'Registry World',
        areaIds: [RVR_AREA],
        startAreaId: RVR_AREA,
        lives: 3,
      },
    ]),
    areas: catalogueOf([
      {
        id: RVR_AREA,
        worldId: RVR_WORLD,
        name: 'Registry Area',
        roomIds: [CURRENT_ROOM, OTHER_ROOM],
        startRoomId: CURRENT_ROOM,
        lives: 3,
      },
    ]),
    rooms: catalogueOf(reprintRooms(currentWhen)),
    // A covered spec topic in this area keeps the win set non-empty, so the
    // opening `talk-to` turn does not end the game before the topic pick.
    specTopics: {
      getById: (id: string) => (id === SPEC_TOPIC.id ? SPEC_TOPIC : undefined),
      getByRoomId: () => [SPEC_TOPIC],
      getByAreaId: (worldId: string, areaId: string) =>
        worldId === RVR_WORLD && areaId === RVR_AREA ? [SPEC_TOPIC] : [],
    },
  };
}

function reprintState(
  roomId: string,
  flags: Readonly<Record<string, boolean>> = {},
): GameState {
  return sessionState({
    flags: { ...flags },
    dtoOverrides: {
      player: {
        position: { worldId: RVR_WORLD, areaId: RVR_AREA, roomId },
        inventory: [],
        lives: 3,
      },
      rooms: {
        [CURRENT_ROOM]: { inventory: [] },
        [OTHER_ROOM]: { inventory: [] },
      },
      progress: [
        {
          worldId: RVR_WORLD,
          areaId: RVR_AREA,
          visitedRooms: [],
          completedTopics: [],
          earnedScore: 0,
          maxScore: 10,
        },
      ],
    },
  });
}

interface FactOptions {
  readonly items?: readonly ItemDefinition[];
  readonly otherWhen?: Condition;
  readonly quizzes?: readonly Quiz[];
  readonly puzzles?: readonly Puzzle[];
}

// The smallest real seam: apply one fact-changing effect to a fixture state
// and read the emitted stream. No turn, storage or clock is involved.
function factBundle(
  currentWhen: Condition,
  options: FactOptions = {},
): ContentBundle {
  return {
    ...reprintBundle(currentWhen, OTHER_FLAG),
    rooms: catalogueOf(reprintRooms(currentWhen, options.otherWhen)),
    items: catalogueOf(options.items ?? [LEDGER]),
    quizzes: catalogueOf(options.quizzes ?? []),
    puzzles: catalogueOf(options.puzzles ?? []),
  };
}

function factEvents(bundle: ContentBundle, state: GameState, effect: Effect) {
  return createEffectApplier(state, {
    bundle,
    random: new FakeRandom([0]),
  }).apply(effect);
}

function expectFactReprint(
  events: readonly GameEvent[],
  expected: RoomMessage,
): RoomMessage {
  expect(roomMessagesOf(events)).toEqual([expected]);
  const reprint = roomMessagesOf(events)[0];
  if (reprint === undefined) throw new Error('Fixture: no room message.');
  expect(reprint.lines?.length).toBeGreaterThan(0);
  return reprint;
}

// A full conversation turn is the ordering seam: respondToTopic() pushes
// npc-spoke before it applies topic effects (TopicResponse.ts L290-320).
function selectTopicTurn(
  bundle: ContentBundle,
  state: GameState,
): readonly GameEvent[] {
  const { game } = sessionGame({ bundle, state, random: new FakeRandom([0]) });
  game.submit(`talk to ${FIRST_ALIAS}`);
  const index =
    activeTopicsFor(bundle, state, FIRST_ACTOR_ID).findIndex(
      (entry) => entry.id === TOPIC_ID,
    ) + 1;
  if (index === 0) {
    throw new Error(`Fixture topic '${TOPIC_ID}' is not active.`);
  }
  return game.submit(String(index));
}

function authoredWhyHereTurn(): {
  readonly events: readonly GameEvent[];
  readonly state: GameState;
} {
  const state = authoredState({ roomId: 'room-arrival' });
  const { game } = authoredGame({ state });
  game.submit('talk to ai');
  const index =
    activeTopicsFor(authoredBundle, state, 'npc-the-ai').findIndex(
      (entry) => entry.id === 'topic-ai-why-here',
    ) + 1;
  if (index === 0) {
    throw new Error(
      'Fixture: topic-ai-why-here is not active in room-arrival.',
    );
  }
  return { events: game.submit(String(index)), state };
}

// The expected reprint is what `look` would emit in the post-effect state:
// application-and-ui.md §6.1 says the room-description message carries the
// same room-entry lines that formatEvent resolves for a look re-read.
function lookMessageEventFor(
  bundle: ContentBundle,
  state: GameState,
): RoomMessage {
  const context: TurnContext = {
    turn: state.turn,
    state,
    bundle,
    random: new FakeRandom([0]),
    command: { kind: 'look' },
  };
  const [effect] = lookHandler({ kind: 'look' }, context);
  if (
    effect === undefined ||
    effect.kind !== 'message' ||
    effect.roomDescription !== true
  ) {
    throw new Error('Fixture: look must produce one room-description effect.');
  }
  return {
    type: 'message',
    text: effect.text,
    roomDescription: true,
    ...(effect.lines !== undefined && { lines: effect.lines }),
  };
}

function roomMessagesOf(events: readonly GameEvent[]): readonly RoomMessage[] {
  return events.filter(
    (event): event is RoomMessage =>
      event.type === 'message' && event.roomDescription === true,
  );
}

function changedFlagsOf(events: readonly GameEvent[]): readonly string[] {
  return events.flatMap((event) =>
    event.type === 'flag-changed' ? [event.flag] : [],
  );
}

function expectReprintAfterReply(
  events: readonly GameEvent[],
  expected: RoomMessage,
  reply: string,
  flag: string,
  actorId: string,
): void {
  const reprints = roomMessagesOf(events);
  expect(reprints).toHaveLength(1);
  expect(reprints).toEqual([expected]);
  const reprint = reprints[0];
  if (reprint === undefined) {
    throw new Error('Fixture: the room-description event is missing.');
  }
  expect(reprint.roomDescription).toBe(true);
  expect(reprint.lines).toEqual(expected.lines);
  expect(changedFlagsOf(events)).toEqual([flag]);
  expect(events).toContainEqual({
    type: 'npc-spoke',
    actorId,
    text: reply,
  });
  const replyIndex = events.findIndex(
    (event) => event.type === 'npc-spoke' && event.text === reply,
  );
  expect(replyIndex).toBeGreaterThanOrEqual(0);
  expect(events.indexOf(reprint)).toBeGreaterThan(replyIndex);
}

describe('ROOM-VARIANT-REPRINT-01 — current-room block reprint on a variant flag change', () => {
  it('ROOM-VARIANT-REPRINT-01-01: the arrival topic reply reprints the current room text after itself', () => {
    const authoredTopic =
      authoredBundle.conversationTopics.getById('topic-ai-why-here');
    const reply = authoredTopic?.responses[0];
    if (authoredTopic === undefined || reply === undefined) {
      throw new Error('Fixture: the authored why-here topic is missing.');
    }
    const { events, state } = authoredWhyHereTurn();
    const expected = lookMessageEventFor(authoredBundle, state);

    expectReprintAfterReply(
      events,
      expected,
      reply,
      'arrival-route-given',
      'npc-the-ai',
    );

    const reprint = roomMessagesOf(events)[0];
    if (reprint === undefined) {
      throw new Error('Fixture: the room-description event is missing.');
    }
    const lines = formatEvent(reprint, authoredBundle).join('\n');
    const actor = authoredBundle.actors.getById('npc-the-ai');
    const visibleName = actor?.displayName ?? actor?.aliases[0];
    if (visibleName === undefined) {
      throw new Error('Fixture: the AI display name is missing.');
    }
    expect(lines).toContain(visibleName);
    expect(lines).not.toContain('${npc:');
    expect(lines).toContain('Type `south`');
    expect(lines).toContain('Type `east`');
    expect(formatEvent(reprint, authoredBundle)).toEqual(
      formatEvent(expected, authoredBundle),
    );
  });

  it('ROOM-VARIANT-REPRINT-01-02: a nested flag condition reprints the current room after the authored reply', () => {
    const nestedWhen: Condition = {
      kind: 'all',
      of: [
        { kind: 'not', of: flagSetWhen(UNRELATED_FLAG) },
        {
          kind: 'any',
          of: [flagSetWhen(SELECT_FLAG), flagSetWhen(ABSENT_FLAG)],
        },
      ],
    };
    const bundle = reprintBundle(nestedWhen, SELECT_FLAG);
    const state = reprintState(CURRENT_ROOM);
    const before = lookMessageEventFor(bundle, state);

    const events = selectTopicTurn(bundle, state);
    const after = lookMessageEventFor(bundle, state);

    expect(after.lines?.[2]).not.toBe(before.lines?.[2]);
    expectReprintAfterReply(events, after, REPLY, SELECT_FLAG, FIRST_ACTOR_ID);
  });

  it('ROOM-VARIANT-REPRINT-01-03: an unrelated flag changes only itself and leaves the room text alone', () => {
    const bundle = reprintBundle(flagSetWhen(SELECT_FLAG), UNRELATED_FLAG);
    const state = reprintState(CURRENT_ROOM);
    const before = lookMessageEventFor(bundle, state);

    const events = selectTopicTurn(bundle, state);

    expect(changedFlagsOf(events)).toEqual([UNRELATED_FLAG]);
    expect(roomMessagesOf(events)).toEqual([]);
    expect(lookMessageEventFor(bundle, state)).toEqual(before);
  });

  it('ROOM-VARIANT-REPRINT-01-04: a flag consumed only by another room leaves the current room text alone', () => {
    const bundle = reprintBundle(flagSetWhen(SELECT_FLAG), OTHER_FLAG);
    const state = reprintState(CURRENT_ROOM);
    const before = lookMessageEventFor(bundle, state);

    const events = selectTopicTurn(bundle, state);

    expect(changedFlagsOf(events)).toEqual([OTHER_FLAG]);
    expect(roomMessagesOf(events)).toEqual([]);
    expect(lookMessageEventFor(bundle, state)).toEqual(before);

    // The changed flag really selects a variant, but only in the other room.
    const elsewhere = lookMessageEventFor(
      bundle,
      reprintState(OTHER_ROOM, { [OTHER_FLAG]: true }),
    );
    expect(elsewhere.lines?.[2]).toContain(`\${item:${LEDGER_ID}}`);
    expect(elsewhere.lines?.[2]).not.toContain(OTHER_DEFAULT_DESCRIPTION);
  });

  it('ROOM-VARIANT-REPRINT-01-05: a non-arrival room reprints after its own selecting flag changes', () => {
    const bundle = reprintBundle(flagSetWhen(SELECT_FLAG), SELECT_FLAG);
    const state = reprintState(CURRENT_ROOM);
    const before = lookMessageEventFor(bundle, state);

    const events = selectTopicTurn(bundle, state);
    const after = lookMessageEventFor(bundle, state);

    expect(after.lines?.[2]).not.toBe(before.lines?.[2]);
    expectReprintAfterReply(events, after, REPLY, SELECT_FLAG, FIRST_ACTOR_ID);

    const reprint = roomMessagesOf(events)[0];
    if (reprint === undefined) {
      throw new Error('Fixture: the room-description event is missing.');
    }
    const formatted = formatEvent(reprint, bundle).join('\n');
    expect(formatted).toContain(`\${entity-item:${LEDGER.name}}`);
    expect(formatted).not.toContain('${item:');
  });
});

// The primary event keeps its count and owner fields; its position anchors the
// reprint ordering assertion in each row below.
function expectSoleEvent<T extends GameEvent['type']>(
  events: readonly GameEvent[],
  type: T,
  fields: Partial<Extract<GameEvent, { type: T }>>,
): number {
  const found = events.filter((event) => event.type === type);
  expect(found).toHaveLength(1);
  expect(found[0]).toMatchObject(fields);
  return events.findIndex((event) => event.type === type);
}

describe('ROOM-VARIANT-REPRINT-02 — reprint on any consumed fact kind change', () => {
  it('ROOM-VARIANT-REPRINT-02-01: a consumed has-item fact reprints after its item-moved event', () => {
    const when: Condition = {
      kind: 'all',
      of: [
        { kind: 'not', of: flagSetWhen(UNRELATED_FLAG) },
        { kind: 'has-item', itemId: WEIGHT_ID },
      ],
    };
    const bundle = factBundle(when, { items: [LEDGER, WEIGHT] });
    const state = reprintState(CURRENT_ROOM);
    const effect: Effect = { kind: 'grant-item', itemId: WEIGHT_ID };
    const events = factEvents(bundle, state, effect);
    const expected = lookMessageEventFor(bundle, state);
    const primary = expectSoleEvent(events, 'item-moved', {
      itemId: WEIGHT_ID,
      fromOwnerId: 'world',
      toOwnerId: 'player',
    });
    const reprint = expectFactReprint(events, expected);
    expect(events.indexOf(reprint)).toBe(primary + 1);
  });

  it('ROOM-VARIANT-REPRINT-02-02: a consumed quiz-passed fact reprints after quiz-ended', () => {
    const when: Condition = { kind: 'quiz-passed', quizId: QUIZ_ID };
    const bundle = factBundle(when, { quizzes: [PASSED_QUIZ] });
    const state = reprintState(CURRENT_ROOM, { [QUIZ_FLAG]: true });
    const effect: Effect = {
      kind: 'end-quiz',
      quizId: QUIZ_ID,
      passed: true,
      reason: 'pass mark met',
    };
    const events = factEvents(bundle, state, effect);
    const expected = lookMessageEventFor(bundle, state);
    const primary = expectSoleEvent(events, 'quiz-ended', {
      quizId: QUIZ_ID,
      passed: true,
      reason: 'pass mark met',
    });
    const buffered = events.filter(
      (event) => event.type === 'actor-state-changed',
    );
    expect(buffered).toHaveLength(1);
    const reprint = expectFactReprint(events, expected);
    expect(events.indexOf(reprint)).toBeGreaterThan(primary);
  });

  it('ROOM-VARIANT-REPRINT-02-03: a consumed puzzle-solved fact reprints after puzzle-solved', () => {
    const when: Condition = { kind: 'puzzle-solved', puzzleId: PUZZLE_ID };
    const bundle = factBundle(when, { puzzles: [LATCH_PUZZLE] });
    const state = reprintState(CURRENT_ROOM);
    const effect: Effect = { kind: 'set-puzzle-solved', puzzleId: PUZZLE_ID };
    const events = factEvents(bundle, state, effect);
    const expected = lookMessageEventFor(bundle, state);
    const primary = expectSoleEvent(events, 'puzzle-solved', {
      puzzleId: PUZZLE_ID,
    });
    const reprint = expectFactReprint(events, expected);
    expect(events.indexOf(reprint)).toBeGreaterThan(primary);
  });

  it('ROOM-VARIANT-REPRINT-02-04: a fact no current-room variant consumes emits no reprint', () => {
    const currentWhen: Condition = { kind: 'has-item', itemId: WEIGHT_ID };
    const otherWhen: Condition = { kind: 'has-item', itemId: STAMP_ID };
    const bundle = factBundle(currentWhen, {
      items: [LEDGER, STAMP],
      otherWhen,
      quizzes: [PASSED_QUIZ],
      puzzles: [LATCH_PUZZLE],
    });
    const state = reprintState(CURRENT_ROOM, { [QUIZ_FLAG]: true });
    const before = lookMessageEventFor(bundle, state);
    const cases: readonly Effect[] = [
      { kind: 'grant-item', itemId: STAMP_ID },
      { kind: 'end-quiz', quizId: QUIZ_ID, passed: true, reason: 'done' },
      { kind: 'set-puzzle-solved', puzzleId: PUZZLE_ID },
    ];
    const primaryTypes = ['item-moved', 'quiz-ended', 'puzzle-solved'] as const;
    for (const [index, effect] of cases.entries()) {
      const events = factEvents(bundle, state, effect);
      expect(roomMessagesOf(events)).toEqual([]);
      expect(lookMessageEventFor(bundle, state)).toEqual(before);
      const primary = events.filter(
        (event) => event.type === primaryTypes[index],
      );
      expect(primary).toHaveLength(1);
    }
  });
});
