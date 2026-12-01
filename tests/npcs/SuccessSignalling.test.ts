// Generic regression pins for success signalling (matrix E-02). These use a
// purpose-built fixture topic that authors `complete-topic`; the Priya card
// pins are a separate step 8 block and deliberately absent here. No Category B
// fixture is used and no assertion depends on authored prose.
import { expect, it } from 'vitest';
import { menuLabel } from '../../src/application/Game';
import type { GameEvent } from '../../src/core/events/GameEvent';
import {
  AFTER_PROMPT,
  AFTER_REPLY,
  AFTER_TOPIC_ID,
  COMPLETING_TOPIC_ID,
  DEFAULT_PROMPT,
  DEFAULT_TOPIC_ID,
  FIRST_ACTOR_ID,
  FIRST_ALIAS,
  sessionBundle,
  sessionGame,
  sessionState,
  spokenOf,
} from '../fixtures/conversationSession';
import { COMPLETE_FLAG } from '../fixtures/conversationSession';
import { topic } from '../fixtures/npcs';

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
