// Red tests for the session lifecycle (plan §1 items 1, 5, 9 and §5d;
// matrix C-06, C-07, C-08, C-09, C-11, C-12). Every collaborator is an
// in-memory fake and all IDs, replies and effects are declared inline.
import { describe, expect, it } from 'vitest';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { GameEvent } from '../../src/core/events/GameEvent';
import { actorState, node, topic } from '../fixtures/npcs';
import {
  AFTER_REPLY,
  AFTER_TOPIC_ID,
  conversationOf,
  DEFAULT_PROMPT,
  DEFAULT_REPLY,
  DEFAULT_TOPIC_ID,
  eventTypesOf,
  FIRST_ACTOR_ID,
  FIRST_ALIAS,
  INITIAL_STATE_ID,
  messagesOf,
  NODE_ID,
  NODE_REPLY,
  NODE_TOPIC_ID,
  PRESENTATION_STATE_ID,
  SECOND_ACTOR_ID,
  SECOND_ALIAS,
  seedConversation,
  sessionBundle,
  sessionGame,
  sessionState,
  spokenOf,
} from '../fixtures/conversationSession';

const GREETING = 'The fixture speaker greets you.';
const ON_EXIT = 'The fixture speaker says a state farewell.';
const INTRO = 'The fixture speaker explains the record.';

function defaultTopic(): ReturnType<typeof topic> {
  return topic({
    id: DEFAULT_TOPIC_ID,
    match: { kind: 'askTell', objectIds: [] },
    responses: [DEFAULT_REPLY],
    strategy: { kind: 'sequence' },
    prompt: DEFAULT_PROMPT,
  });
}

function presentingTopic(): ReturnType<typeof topic> {
  return topic({
    id: 'topic-presenting',
    match: { kind: 'askTell', objectIds: [] },
    responses: [INTRO],
    strategy: { kind: 'sequence' },
    effects: [
      {
        kind: 'set-actor-state',
        actorId: FIRST_ACTOR_ID,
        stateId: PRESENTATION_STATE_ID,
      },
    ],
  });
}

function lifecycleBundle(hasPresentation = false): ContentBundle {
  return sessionBundle({
    states: [
      actorState(INITIAL_STATE_ID, {
        onEnter: [{ kind: 'message', text: GREETING }],
        onExit: [{ kind: 'message', text: ON_EXIT }],
      }),
      actorState(PRESENTATION_STATE_ID, {
        onExit: [{ kind: 'message', text: ON_EXIT }],
      }),
    ],
    topics: [defaultTopic(), ...(hasPresentation ? [presentingTopic()] : [])],
  });
}

function endedFor(events: readonly GameEvent[], actorId: string): GameEvent[] {
  return events.filter(
    (event) => event.type === 'conversation-ended' && event.actorId === actorId,
  );
}

describe('conversation session lifecycle (npcs.md §4, §5, §7)', () => {
  it('C-06: talk-to opens a runtime session with the authored onEnter and writes no actor state', () => {
    const bundle = lifecycleBundle();
    const state = sessionState();
    const { game } = sessionGame({ bundle, state });

    const events = game.submit(`talk ${FIRST_ALIAS}`);

    expect(
      endedFor(events, FIRST_ACTOR_ID),
      'opening a session must not end one',
    ).toEqual([]);
    expect(events).toContainEqual({
      type: 'conversation-started',
      actorId: FIRST_ACTOR_ID,
    });
    expect(messagesOf(events)).toContain(GREETING);
    expect(
      conversationOf(state)?.actorId,
      'the runtime session owns the actor',
    ).toBe(FIRST_ACTOR_ID);
    expect(
      state.npcs[FIRST_ACTOR_ID]?.stateId,
      'the authored presentation state is not overwritten on start',
    ).toBe(INITIAL_STATE_ID);
    expect(
      eventTypesOf(events),
      'no engine talking state is written on start',
    ).not.toContain('actor-state-changed');
  });

  it('C-06: an addressed give opens a session without writing actor state', () => {
    const bundle = sessionBundle({ topics: [defaultTopic()] });
    const state = sessionState();
    const { game } = sessionGame({ bundle, state });

    const events = game.submit(`give lamp to ${FIRST_ALIAS}`);

    expect(events).toContainEqual({
      type: 'conversation-started',
      actorId: FIRST_ACTOR_ID,
    });
    expect(conversationOf(state)?.actorId).toBe(FIRST_ACTOR_ID);
    expect(state.npcs[FIRST_ACTOR_ID]?.stateId).toBe(INITIAL_STATE_ID);
    expect(eventTypesOf(events)).not.toContain('actor-state-changed');
  });

  it('C-06: an addressed show opens a session without writing actor state', () => {
    const bundle = sessionBundle({ topics: [defaultTopic()] });
    const state = sessionState();
    const { game } = sessionGame({ bundle, state });

    const events = game.submit(`show lamp to ${FIRST_ALIAS}`);

    expect(events).toContainEqual({
      type: 'conversation-started',
      actorId: FIRST_ACTOR_ID,
    });
    expect(conversationOf(state)?.actorId).toBe(FIRST_ACTOR_ID);
    expect(state.npcs[FIRST_ACTOR_ID]?.stateId).toBe(INITIAL_STATE_ID);
    expect(eventTypesOf(events)).not.toContain('actor-state-changed');
  });

  it('C-07: addressing a second actor ends the first session before opening the second and keeps the first authored state', () => {
    const bundle = lifecycleBundle(true);
    const state = sessionState({ stateId: PRESENTATION_STATE_ID });
    const { game } = sessionGame({ bundle, state });
    game.submit(`talk ${FIRST_ALIAS}`);

    const events = game.submit(`talk ${SECOND_ALIAS}`);

    const firstEnd = events.findIndex(
      (event) =>
        event.type === 'conversation-ended' && event.actorId === FIRST_ACTOR_ID,
    );
    const secondStart = events.findIndex(
      (event) =>
        event.type === 'conversation-started' &&
        event.actorId === SECOND_ACTOR_ID,
    );
    expect(
      firstEnd,
      'the first session ends in this turn',
    ).toBeGreaterThanOrEqual(0);
    expect(
      secondStart,
      'the second session opens in this turn',
    ).toBeGreaterThanOrEqual(0);
    expect(firstEnd).toBeLessThan(secondStart);
    expect(conversationOf(state)?.actorId).toBe(SECOND_ACTOR_ID);
    expect(game.getViewData().conversation?.actorId).toBe(SECOND_ACTOR_ID);
    expect(
      state.npcs[FIRST_ACTOR_ID]?.stateId,
      'handover never resets the first actor to its declared initial state',
    ).toBe(PRESENTATION_STATE_ID);
    expect(messagesOf(events)).not.toContain(ON_EXIT);
  });

  it('C-08: bye speaks the plain Goodbye. message, then closes with no onExit, no topic and no reset', () => {
    const bundle = lifecycleBundle();
    const state = sessionState({ stateId: PRESENTATION_STATE_ID });
    const { game } = sessionGame({ bundle, state });
    game.submit(`talk ${FIRST_ALIAS}`);

    const events = game.submit('bye');

    expect(messagesOf(events)).toEqual(['Goodbye.']);
    const goodbyeIndex = messagesOf(events).indexOf('Goodbye.');
    expect(
      events.findIndex(
        (event) =>
          event.type === 'conversation-ended' &&
          event.actorId === FIRST_ACTOR_ID,
      ),
    ).toBeGreaterThan(goodbyeIndex);
    expect(endedFor(events, FIRST_ACTOR_ID)).toHaveLength(1);
    expect(messagesOf(events)).not.toContain(ON_EXIT);
    expect(eventTypesOf(events)).not.toContain('actor-state-changed');
    expect(spokenOf(events)).toEqual([]);
    expect(state.npcs[FIRST_ACTOR_ID]?.stateId).toBe(PRESENTATION_STATE_ID);
    expect(conversationOf(state)).toBeUndefined();
  });

  it('C-08: goodbye is the same plain farewell as bye', () => {
    const bundle = lifecycleBundle();
    const state = sessionState({ stateId: PRESENTATION_STATE_ID });
    const { game } = sessionGame({ bundle, state });
    game.submit(`talk ${FIRST_ALIAS}`);

    const events = game.submit('goodbye');

    expect(messagesOf(events)).toEqual(['Goodbye.']);
    expect(endedFor(events, FIRST_ACTOR_ID)).toHaveLength(1);
    expect(state.npcs[FIRST_ACTOR_ID]?.stateId).toBe(PRESENTATION_STATE_ID);
    expect(conversationOf(state)).toBeUndefined();
  });

  it('C-09: leaving the room closes the session without an onExit or a reset', () => {
    const bundle = lifecycleBundle();
    const state = sessionState({ stateId: PRESENTATION_STATE_ID });
    const { game } = sessionGame({ bundle, state });
    game.submit(`talk ${FIRST_ALIAS}`);

    const events = game.submit('go north');

    expect(endedFor(events, FIRST_ACTOR_ID)).toHaveLength(1);
    expect(conversationOf(state)).toBeUndefined();
    expect(state.npcs[FIRST_ACTOR_ID]?.stateId).toBe(PRESENTATION_STATE_ID);
    expect(messagesOf(events)).not.toContain(ON_EXIT);
    expect(game.getViewData().conversation).toBeUndefined();
  });

  it('C-09: an authored exit-node ends only the node and keeps the session', () => {
    const exitingTopic = topic({
      id: NODE_TOPIC_ID,
      responses: [NODE_REPLY],
      strategy: { kind: 'sequence' },
      effects: [{ kind: 'exit-node', actorId: FIRST_ACTOR_ID }],
    });
    const bundle = sessionBundle({
      topics: [
        defaultTopic(),
        exitingTopic,
        topic({
          id: AFTER_TOPIC_ID,
          responses: [AFTER_REPLY],
          strategy: { kind: 'sequence' },
        }),
      ],
      nodes: [node({ id: NODE_ID, topics: [exitingTopic] })],
    });
    const state = seedConversation(
      sessionState({ activeNodeId: NODE_ID }),
      FIRST_ACTOR_ID,
    );
    const { game } = sessionGame({
      bundle,
      state,
      resolve: () => ({ kind: 'select-topic', index: 1 }),
    });

    const events = game.submit('1');

    expect(eventTypesOf(events)).toContain('node-exited');
    expect(endedFor(events, FIRST_ACTOR_ID)).toEqual([]);
    expect(conversationOf(state)?.actorId).toBe(FIRST_ACTOR_ID);
    expect(state.npcs[FIRST_ACTOR_ID]?.activeNodeId).toBeUndefined();
    expect(game.getViewData().conversation?.options.length).toBeGreaterThan(0);
  });

  it('C-09: a consumed non sticky pick expires the node and closes the session', () => {
    const consumedTopic = topic({
      id: NODE_TOPIC_ID,
      responses: [NODE_REPLY],
      strategy: { kind: 'sequence' },
    });
    const bundle = sessionBundle({
      topics: [defaultTopic(), consumedTopic],
      nodes: [node({ id: NODE_ID, topics: [consumedTopic] })],
    });
    const state = seedConversation(
      sessionState({ activeNodeId: NODE_ID }),
      FIRST_ACTOR_ID,
    );
    const { game } = sessionGame({
      bundle,
      state,
      resolve: () => ({ kind: 'select-topic', index: 1 }),
    });

    const events = game.submit('1');

    expect(eventTypesOf(events)).toContain('node-exited');
    expect(
      events.find(
        (event) =>
          event.type === 'conversation-ended' &&
          event.actorId === FIRST_ACTOR_ID &&
          event.reason === 'node expired',
      ),
    ).toBeDefined();
    expect(conversationOf(state)).toBeUndefined();
    expect(state.npcs[FIRST_ACTOR_ID]?.activeNodeId).toBeUndefined();
  });

  it('C-11: an idle talk-to on the session actor keeps the node, speaks the default and counts no use', () => {
    const nodeTopic = topic({
      id: NODE_TOPIC_ID,
      responses: [NODE_REPLY],
      strategy: { kind: 'sequence' },
    });
    const bundle = sessionBundle({
      topics: [defaultTopic(), nodeTopic],
      nodes: [node({ id: NODE_ID, topics: [nodeTopic] })],
    });
    const state = seedConversation(
      sessionState({ activeNodeId: NODE_ID }),
      FIRST_ACTOR_ID,
    );
    const usesBefore = { ...state.npcs[FIRST_ACTOR_ID]?.topicUses };
    const { game } = sessionGame({ bundle, state });

    const events = game.submit(`talk ${FIRST_ALIAS}`);

    expect(spokenOf(events)).toContain(DEFAULT_REPLY);
    expect(conversationOf(state)?.actorId).toBe(FIRST_ACTOR_ID);
    expect(state.npcs[FIRST_ACTOR_ID]?.activeNodeId).toBe(NODE_ID);
    expect(state.npcs[FIRST_ACTOR_ID]?.topicUses).toEqual(usesBefore);
    expect(endedFor(events, FIRST_ACTOR_ID)).toEqual([]);
  });

  it('C-12: bye with no session keeps the documented precondition reply and changes nothing', () => {
    const bundle = lifecycleBundle();
    const state = sessionState();
    const { game } = sessionGame({ bundle, state });
    const before = JSON.stringify(state.npcs);

    const events = game.submit('bye');

    expect(messagesOf(events)).toEqual(['You are not in a conversation.']);
    expect(endedFor(events, FIRST_ACTOR_ID)).toEqual([]);
    expect(conversationOf(state)).toBeUndefined();
    expect(JSON.stringify(state.npcs)).toBe(before);
  });
});
