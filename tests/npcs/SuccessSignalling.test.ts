// Regression pins for success signalling (matrix E-02). The generic pins use a
// purpose-built fixture topic that authors `complete-topic`; the Priya card
// pins at the foot of the file use the real authored topics and node from the
// generated assistance ward bundle. No Category B fixture is used.
import { expect, it } from 'vitest';
import { menuLabel, type Game } from '../../src/application/Game';
import { conversationTopics } from '../../src/content/authored/conversation-topics';
import { nodes } from '../../src/content/authored/nodes';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { GameEvent } from '../../src/core/events/GameEvent';
import type { GameState } from '../../src/core/GameState';
import type { ConversationNode } from '../../src/core/npcs/ConversationNode';
import type { ConversationTopic } from '../../src/core/npcs/ConversationTopic';
import { activeTopicsFor } from '../../src/core/npcs/TopicMenu';
import {
  AFTER_PROMPT,
  AFTER_REPLY,
  AFTER_TOPIC_ID,
  COMPLETING_TOPIC_ID,
  DEFAULT_PROMPT,
  DEFAULT_TOPIC_ID,
  FIRST_ACTOR_ID,
  FIRST_ALIAS,
  seedConversation,
  sessionBundle,
  sessionGame,
  sessionState,
  spokenOf,
} from '../fixtures/conversationSession';
import { COMPLETE_FLAG } from '../fixtures/conversationSession';
import { npcDto, topic } from '../fixtures/npcs';

const FINAL_REPLY = 'You have lit the fixture record.';

function afterTopic() {
  return topic({
    id: AFTER_TOPIC_ID,
    match: { kind: 'askTell', objectIds: [] },
    isActive: { kind: 'flag-set', flag: COMPLETE_FLAG },
    responses: [AFTER_REPLY],
    strategy: { kind: 'sequence' },
    prompt: AFTER_PROMPT,
  });
}

// Bound to the lamp object so the idle talk-to turn cannot consume it before
// the completing turn; the addressed give selects it deliberately.
function completingTopic() {
  return topic({
    id: COMPLETING_TOPIC_ID,
    match: { kind: 'askTell', objectIds: ['lamp'] },
    responses: [FINAL_REPLY],
    strategy: { kind: 'once' },
    effects: [
      { kind: 'set-flag', flag: COMPLETE_FLAG, value: true },
      { kind: 'complete-topic', topicId: COMPLETING_TOPIC_ID },
      { kind: 'exit-node', actorId: FIRST_ACTOR_ID },
    ],
  });
}

function defaultTopic() {
  return topic({
    id: DEFAULT_TOPIC_ID,
    match: { kind: 'askTell', objectIds: [] },
    responses: ['The fixture speaker changes the subject.'],
    strategy: { kind: 'sequence' },
    prompt: DEFAULT_PROMPT,
  });
}

function completingGame() {
  const bundle = sessionBundle({
    topics: [completingTopic(), afterTopic(), defaultTopic()],
  });
  const state = sessionState();
  const gameAndState = sessionGame({ bundle, state });
  gameAndState.game.submit(`talk ${FIRST_ALIAS}`);
  return gameAndState;
}

function eventsOfCompletion(): readonly GameEvent[] {
  return completingGame().game.submit(`give lamp to ${FIRST_ALIAS}`);
}

function indexOfType(events: readonly GameEvent[], type: string): number {
  return events.findIndex((event) => event.type === type);
}

it('E-02: a once completing topic speaks its final reply and lands its flag in the same turn', () => {
  const { game, state } = completingGame();

  const events = game.submit(`give lamp to ${FIRST_ALIAS}`);

  expect(spokenOf(events)).toContain(FINAL_REPLY);
  expect(events).toContainEqual({
    type: 'flag-changed',
    flag: COMPLETE_FLAG,
    value: true,
  });
  expect(indexOfType(events, 'npc-spoke')).toBeLessThan(
    indexOfType(events, 'flag-changed'),
  );
  expect(state.flags[COMPLETE_FLAG]).toBe(true);
});

it('E-02: the authored complete-topic emits topic-completed', () => {
  const events = eventsOfCompletion();

  expect(events).toContainEqual({
    type: 'topic-completed',
    topicId: COMPLETING_TOPIC_ID,
  });
});

it('E-02: an authored exit-node ends only the node and the session survives', () => {
  const { game } = completingGame();

  const events = game.submit(`give lamp to ${FIRST_ALIAS}`);

  expect(events).toContainEqual({
    type: 'node-exited',
    actorId: FIRST_ACTOR_ID,
  });
  expect(game.getViewData().conversation?.actorId).toBe(FIRST_ACTOR_ID);
});

it('E-02: the next menu offers the flag gated after topic with a prompt label', () => {
  const { game } = completingGame();

  game.submit(`give lamp to ${FIRST_ALIAS}`);

  const labels =
    game.getViewData().conversation?.options.map((entry) => entry.label) ?? [];
  expect(labels).toContain(menuLabel(AFTER_PROMPT));
});

// Priya card pins. Every id, prompt and reply below is read from the generated
// assistance ward bundle, so the tests exercise the real authored wiring.
const PRIYA_ID = 'npc-priya';
const CHOICE_NODE_ID = 'node-priya-choice';
const CHOICE_FLAG = 'priya-choice-taken';
const REASON_FLAG = 'priya-reasoning-recovered';
const REASON_TOPIC_ID = 'topic-priya-choice-reason';
const CONFIRM_TOPIC_ID = 'topic-priya-recovered-default';
const TUTORIAL_MECHANICS = 'tutorial-mechanics';
const CONFIRM_LABEL = 'What did you write down, Priya?';

function authoredTopic(id: string): ConversationTopic {
  const found = conversationTopics.find((entry) => entry.id === id);
  if (found === undefined) throw new Error(`missing authored topic ${id}`);
  return found;
}

function authoredNode(id: string): ConversationNode {
  const found = nodes.find((entry) => entry.id === id);
  if (found === undefined) throw new Error(`missing authored node ${id}`);
  return found;
}

function authoredReply(id: string): string {
  const found = authoredTopic(id).responses[0];
  if (found === undefined) throw new Error(`missing authored reply for ${id}`);
  if (typeof found !== 'string') {
    throw new TypeError(
      `authored reply for ${id} is conditional text, not prose`,
    );
  }
  return found;
}

function priyaBundle(): ContentBundle {
  return sessionBundle({
    actorIds: [PRIYA_ID],
    topics: [authoredTopic(REASON_TOPIC_ID), authoredTopic(CONFIRM_TOPIC_ID)],
    nodes: [authoredNode(CHOICE_NODE_ID)],
  });
}

// The player is mid node: the choice is taken, the reason is not yet written.
function priyaSetup(): { game: Game; state: GameState; bundle: ContentBundle } {
  const bundle = priyaBundle();
  const state = sessionState({
    actorIds: [PRIYA_ID],
    flags: { [CHOICE_FLAG]: true },
    dtoOverrides: {
      player: {
        position: {
          worldId: 'world-wjec-gcse-computer-science-2025-spec',
          areaId: 'area-assistance-ward',
          roomId: 'room-assistance-records',
        },
        inventory: [],
        lives: 3,
      },
      npcs: { [PRIYA_ID]: npcDto({ activeNodeId: CHOICE_NODE_ID }) },
    },
  });
  seedConversation(state, PRIYA_ID);
  const { game, state: live } = sessionGame({ bundle, state });
  return { game, state: live, bundle };
}

function selectTopicId(
  game: Game,
  state: GameState,
  bundle: ContentBundle,
  topicId: string,
): readonly GameEvent[] {
  const index =
    activeTopicsFor(bundle, state, PRIYA_ID).findIndex(
      (entry) => entry.id === topicId,
    ) + 1;
  return game.submit(String(index));
}

function completingPriyaTurn(): readonly GameEvent[] {
  const { game, state, bundle } = priyaSetup();
  return selectTopicId(game, state, bundle, REASON_TOPIC_ID);
}

it('E-02: the authored Priya reason topic records the REASON recovery without completing tutorial-mechanics', () => {
  const events = completingPriyaTurn();

  expect(events).toContainEqual({
    type: 'flag-changed',
    flag: REASON_FLAG,
    value: true,
  });
  expect(events).not.toContainEqual({
    type: 'topic-completed',
    topicId: TUTORIAL_MECHANICS,
  });
});

it('E-02: the authored Priya final reply is spoken before its flag lands in the same turn', () => {
  const events = completingPriyaTurn();

  expect(spokenOf(events)).toContain(authoredReply(REASON_TOPIC_ID));
  expect(events).toContainEqual({
    type: 'flag-changed',
    flag: REASON_FLAG,
    value: true,
  });
  expect(indexOfType(events, 'npc-spoke')).toBeLessThan(
    indexOfType(events, 'flag-changed'),
  );
});

it('E-02: the next Priya menu offers the flag gated confirmation topic with its authored label while the session stays open', () => {
  const { game, state, bundle } = priyaSetup();

  selectTopicId(game, state, bundle, REASON_TOPIC_ID);

  expect(
    activeTopicsFor(bundle, state, PRIYA_ID).map((entry) => entry.id),
  ).toContain(CONFIRM_TOPIC_ID);
  const labels =
    game.getViewData().conversation?.options.map((entry) => entry.label) ?? [];
  expect(labels).toContain(CONFIRM_LABEL);
  expect(game.getViewData().conversation?.actorId).toBe(PRIYA_ID);
});

it('E-02: the authored Priya confirmation states the REASON record, the help and the ward moving on', () => {
  const { game, state, bundle } = priyaSetup();

  selectTopicId(game, state, bundle, REASON_TOPIC_ID);
  const events = selectTopicId(game, state, bundle, CONFIRM_TOPIC_ID);

  const spoken = spokenOf(events).join(' ');
  expect(spoken).toContain('The REASON record is lit');
  expect(spoken).toContain(
    'You helped me choose, and I said why the choice holds',
  );
  expect(spoken).toContain('I can say the reason back without guessing');
  expect(spoken).toContain('The ward can move on');
});
