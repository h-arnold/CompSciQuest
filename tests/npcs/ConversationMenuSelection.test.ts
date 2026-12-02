// Red tests for menu enumeration and index selection (plan §2 Selection;
// matrix P-02). The enumeration contract is stable; the index path must read
// the runtime session rather than an engine talking role.
import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import type { Command } from '../../src/core/commands/Command';
import type { GameState } from '../../src/core/GameState';
import { activeTopicsFor } from '../../src/core/npcs/TopicMenu';
import { node, npcDto, topic } from '../fixtures/npcs';
import {
  conversationOf,
  DEFAULT_TOPIC_ID,
  FIRST_ACTOR_ID,
  messagesOf,
  NODE_ID,
  seedConversation,
  sessionBundle,
  sessionGame,
  sessionState,
} from '../fixtures/conversationSession';
import { catalogueOf } from '../fixtures/persistence';

const QUIZ_ID = 'quiz-1';
const QUESTION_ID = 'q-fixture-menu';
const STANDING_FIRST = 'topic-standing-first';
const STANDING_SECOND = 'topic-standing-second';
const NODE_FIRST = 'topic-node-first';
const NODE_SECOND = 'topic-node-second';
const SECOND_NODE_ID = 'node-two';
const GATED_NODE_TOPIC = 'topic-node-gated';
const GATE_FLAG = 'node-gate-open';

function namedTopic(id: string, response: string) {
  return topic({
    id,
    match: { kind: 'askTell', objectIds: [] },
    responses: [response],
    strategy: { kind: 'sequence' },
  });
}

function menuBundle() {
  const nodeFirst = namedTopic(NODE_FIRST, 'The node first reply.');
  const nodeSecond = namedTopic(NODE_SECOND, 'The node second reply.');
  return {
    ...sessionBundle({
      topics: [
        namedTopic(DEFAULT_TOPIC_ID, 'The default reply.'),
        namedTopic(STANDING_FIRST, 'The standing first reply.'),
        namedTopic(STANDING_SECOND, 'The standing second reply.'),
        nodeFirst,
        nodeSecond,
      ],
      nodes: [node({ id: NODE_ID, topics: [nodeFirst, nodeSecond] })],
    }),
    questions: catalogueOf([
      {
        id: QUESTION_ID,
        prompt: 'Fixture question?',
        options: ['first', 'second'],
        correctOptionIds: [0],
        explanation: 'Fixture explanation.',
      },
    ]),
    quizzes: catalogueOf([
      {
        id: QUIZ_ID,
        actorId: FIRST_ACTOR_ID,
        topicId: DEFAULT_TOPIC_ID,
        score: 0,
        questionIds: [QUESTION_ID],
        passMark: 1,
        onPass: [],
        onFail: [],
      },
    ]),
  };
}

function withActiveQuiz(state: GameState): GameState {
  const quiz = state.quiz as {
    activeQuizId?: string;
    questionIds: readonly string[];
  };
  quiz.activeQuizId = QUIZ_ID;
  quiz.questionIds = [QUESTION_ID];
  return state;
}

describe('conversation menu selection (npcs.md §5, application-and-ui.md §5)', () => {
  it('P-02: activeTopicsFor lists open node topics first, then standing topics in authored order', () => {
    const bundle = menuBundle();
    const state = sessionState({ activeNodeId: NODE_ID });

    expect(
      activeTopicsFor(bundle, state, FIRST_ACTOR_ID).map((entry) => entry.id),
    ).toEqual([
      NODE_FIRST,
      NODE_SECOND,
      DEFAULT_TOPIC_ID,
      STANDING_FIRST,
      STANDING_SECOND,
    ]);
    // With no node open, node membership is priority, never exclusivity.
    // Every node topic stays a standing topic with the same id, so all five
    // authored topics are listed in authored order (npcs.md §5 lines 469-476).
    expect(
      activeTopicsFor(bundle, sessionState(), FIRST_ACTOR_ID).map(
        (entry) => entry.id,
      ),
    ).toEqual([
      DEFAULT_TOPIC_ID,
      STANDING_FIRST,
      STANDING_SECOND,
      NODE_FIRST,
      NODE_SECOND,
    ]);
  });

  it('P-04: a closed node topic is enumerated in the standing layer under its own isActive', () => {
    const gated = topic({
      id: GATED_NODE_TOPIC,
      match: { kind: 'askTell', objectIds: [] },
      responses: ['The gated reply.'],
      strategy: { kind: 'sequence' },
      isActive: { kind: 'flag-set', flag: GATE_FLAG },
    });
    const bundle = sessionBundle({
      topics: [namedTopic(DEFAULT_TOPIC_ID, 'The default reply.'), gated],
      nodes: [node({ id: NODE_ID, topics: [gated] })],
    });

    // The topic's own isActive passes, so the closed node leaves it in the
    // standing pool at its authored position (npcs.md §5 lines 469-476).
    const enabled = sessionState({ flags: { [GATE_FLAG]: true } });
    expect(
      activeTopicsFor(bundle, enabled, FIRST_ACTOR_ID).map((entry) => entry.id),
    ).toEqual([DEFAULT_TOPIC_ID, GATED_NODE_TOPIC]);

    // The same standing topic still obeys its own isActive when the flag is
    // absent; node membership alone neither reveals nor hides it.
    const disabled = sessionState();
    expect(
      activeTopicsFor(bundle, disabled, FIRST_ACTOR_ID).map(
        (entry) => entry.id,
      ),
    ).toEqual([DEFAULT_TOPIC_ID]);
  });

  it('P-05: an open node copy wins deduplication and each topic id is listed once at its declared position', () => {
    const nodeFirst = namedTopic(NODE_FIRST, 'The node first reply.');
    const nodeSecond = namedTopic(NODE_SECOND, 'The node second reply.');
    const bundle = sessionBundle({
      topics: [
        namedTopic(DEFAULT_TOPIC_ID, 'The default reply.'),
        namedTopic(STANDING_FIRST, 'The standing first reply.'),
        namedTopic(STANDING_SECOND, 'The standing second reply.'),
        nodeFirst,
        nodeSecond,
      ],
      nodes: [
        node({ id: NODE_ID, topics: [nodeFirst] }),
        node({ id: SECOND_NODE_ID, topics: [nodeSecond] }),
      ],
    });
    const state = sessionState({ activeNodeId: NODE_ID });

    const ids = activeTopicsFor(bundle, state, FIRST_ACTOR_ID).map(
      (entry) => entry.id,
    );

    // NODE_FIRST is carried by the open node and also sits in the standing
    // pool; the node copy wins and NODE_SECOND, carried only by a closed node,
    // returns to its authored standing position (npcs.md §5 lines 469-476).
    expect(ids).toEqual([
      NODE_FIRST,
      DEFAULT_TOPIC_ID,
      STANDING_FIRST,
      STANDING_SECOND,
      NODE_SECOND,
    ]);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.filter((id) => id === NODE_FIRST)).toEqual([NODE_FIRST]);
    expect(ids.indexOf(NODE_FIRST)).toBe(0);
  });

  it('P-06: a spent once node topic is excluded from the standing layer after its node closes', () => {
    const nodeFirst = topic({
      id: NODE_FIRST,
      match: { kind: 'askTell', objectIds: [] },
      responses: ['The node first reply.'],
      strategy: { kind: 'once' },
    });
    const nodeSecond = topic({
      id: NODE_SECOND,
      match: { kind: 'askTell', objectIds: [] },
      responses: ['The node second reply.'],
      strategy: { kind: 'once' },
    });
    const bundle = sessionBundle({
      topics: [
        namedTopic(DEFAULT_TOPIC_ID, 'The default reply.'),
        namedTopic(STANDING_FIRST, 'The standing first reply.'),
        namedTopic(STANDING_SECOND, 'The standing second reply.'),
        nodeFirst,
        nodeSecond,
      ],
      nodes: [node({ id: NODE_ID, topics: [nodeFirst, nodeSecond] })],
    });
    // The spent use is recorded against the shared topic id on this actor.
    const state = sessionState({
      dtoOverrides: {
        npcs: {
          [FIRST_ACTOR_ID]: npcDto({ topicUses: { [NODE_FIRST]: 1 } }),
        },
      },
    });

    const ids = activeTopicsFor(bundle, state, FIRST_ACTOR_ID).map(
      (entry) => entry.id,
    );

    expect(ids).not.toContain(NODE_FIRST);
    expect(ids).toEqual([
      DEFAULT_TOPIC_ID,
      STANDING_FIRST,
      STANDING_SECOND,
      NODE_SECOND,
    ]);
  });

  it('P-02: a bare integer emits select-topic with a one based index from the session', () => {
    const bundle = menuBundle();
    const state = seedConversation(sessionState(), FIRST_ACTOR_ID);

    const command: Command = resolveGameCommand('2', state, bundle);

    expect(command).toEqual({ kind: 'select-topic', index: 2 });
  });

  it('P-02: the enumerated index answers the same topic through a full turn', () => {
    const bundle = menuBundle();
    const state = sessionState();
    const { game } = sessionGame({ bundle, state });
    game.submit('talk guide');

    const events = game.submit('1');

    expect(events).toContainEqual({
      type: 'npc-spoke',
      actorId: FIRST_ACTOR_ID,
      text: 'The default reply.',
    });
    expect(conversationOf(state)?.actorId).toBe(FIRST_ACTOR_ID);
  });

  it('P-02: a bare number during a quiz remains an answer even with a session open', () => {
    const bundle = menuBundle();
    const state = withActiveQuiz(
      seedConversation(sessionState(), FIRST_ACTOR_ID),
    );

    expect(resolveGameCommand('3', state, bundle)).toEqual({
      kind: 'answer',
      option: 3,
    });
  });

  it('P-02: an out of range index is refused with a friendly message and no state delta', () => {
    const bundle = menuBundle();
    const state = seedConversation(sessionState(), FIRST_ACTOR_ID);
    const before = JSON.stringify(state.npcs);
    const { game } = sessionGame({ bundle, state });

    const events = game.submit('9');

    expect(messagesOf(events)).toEqual(['Choose a number from 1 to 5.']);
    expect(JSON.stringify(state.npcs)).toBe(before);
    expect(conversationOf(state)?.actorId).toBe(FIRST_ACTOR_ID);
  });

  it('P-02: an empty topic list is refused with the documented message and no state delta', () => {
    const bundle = sessionBundle();
    const state = seedConversation(sessionState(), FIRST_ACTOR_ID);
    const before = JSON.stringify(state.npcs);
    const { game } = sessionGame({ bundle, state });

    const events = game.submit('1');

    expect(messagesOf(events)).toEqual(['There are no topics to choose from.']);
    expect(JSON.stringify(state.npcs)).toBe(before);
  });

  it('P-02: an active quiz keeps the session chrome but suppresses the numbered menu', () => {
    const bundle = menuBundle();
    const state = withActiveQuiz(
      seedConversation(sessionState(), FIRST_ACTOR_ID),
    );
    const { game } = sessionGame({ bundle, state });

    const view = game.getViewData();

    expect(view.conversation?.actorId).toBe(FIRST_ACTOR_ID);
    expect(view.activeQuiz?.quizId).toBe('quiz-1');
    expect(view.conversation?.options).toEqual([]);
  });
});
