// Regression pins for success signalling (matrix E-02). The generic pins use a
// purpose-built fixture topic that authors `complete-topic`; the Priya pins at
// the foot of the file drive the authored poster use and the confirmation
// topic from the generated assistance ward bundle. No Category B fixture is
// used.
import { expect, it } from 'vitest';
import { menuLabel, type Game } from '../../src/application/Game';
import type { GameEvent } from '../../src/core/events/GameEvent';
import type { GameState } from '../../src/core/GameState';
import { activeTopicsFor } from '../../src/core/npcs/TopicMenu';
import {
  authoredBundle,
  authoredGame,
  authoredState,
  changedFlags,
  messageTexts,
} from '../fixtures/authored';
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

// Priya card pins. Every id, prompt and reply below is read from the generated
// assistance ward bundle, so the tests exercise the real authored wiring.
const RECORDS_ROOM = 'room-assistance-records';
const PRIYA_ID = 'npc-priya';
const PRIYA_ALIAS = 'priya';
const CHOICE_FLAG = 'priya-choice-taken';
const REASON_FLAG = 'priya-reasoning-recovered';
const POSTER_FLAG = 'priya-poster-gill-sans';
const POSTER_ID = 'item-priya-poster';
const FONT_ID = 'item-assistance-gill-sans-font';
const REASONING_STATE_ID = 'actorstate-priya-reasoning';
const CONFIRM_TOPIC_ID = 'topic-priya-recovered-default';
const TUTORIAL_MECHANICS = 'tutorial-mechanics';
const POSTER_USE = 'use gill sans font on poster';

function posterUseState(): GameState {
  return authoredState({
    roomId: RECORDS_ROOM,
    heldItems: [FONT_ID],
    flags: { [CHOICE_FLAG]: true },
  });
}

function posterUseGame(): { game: Game; state: GameState } {
  const state = posterUseState();
  const { game } = authoredGame({ state });
  return { game, state };
}

function posterUseEvents(): readonly GameEvent[] {
  const { game } = posterUseGame();
  return game.submit(POSTER_USE);
}

function posterUseMessage(): string {
  const row = authoredBundle.items
    .getById(FONT_ID)
    ?.targetedUses?.find((entry) => entry.targetId === POSTER_ID);
  const message = row?.effects.find((effect) => effect.kind === 'message');
  if (message === undefined || message.kind !== 'message') {
    throw new Error(`missing authored poster message for ${POSTER_ID}`);
  }
  return message.text;
}

function confirmPrompt(): string {
  const prompt =
    authoredBundle.conversationTopics.getById(CONFIRM_TOPIC_ID)?.prompt;
  if (prompt === undefined) {
    throw new Error(`missing authored prompt for ${CONFIRM_TOPIC_ID}`);
  }
  return prompt;
}

function confirmReply(): string {
  const reply =
    authoredBundle.conversationTopics.getById(CONFIRM_TOPIC_ID)?.responses[0];
  if (typeof reply !== 'string') {
    throw new TypeError(`missing plain authored reply for ${CONFIRM_TOPIC_ID}`);
  }
  return reply;
}

function talkToPriya(game: Game): void {
  game.submit(`talk to ${PRIYA_ALIAS}`);
}

function selectTopicId(
  game: Game,
  state: GameState,
  topicId: string,
): readonly GameEvent[] {
  const index =
    activeTopicsFor(authoredBundle, state, PRIYA_ID).findIndex(
      (entry) => entry.id === topicId,
    ) + 1;
  return game.submit(String(index));
}

it('E-02: the authored Priya poster use records the REASON recovery without completing tutorial-mechanics', () => {
  const events = posterUseEvents();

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

it('E-02: the authored Priya success message is spoken and its flag lands in the same turn', () => {
  const events = posterUseEvents();

  expect(messageTexts(events)).toEqual([posterUseMessage()]);
  expect(changedFlags(events)).toEqual([POSTER_FLAG, REASON_FLAG]);
  expect(events).toContainEqual({
    type: 'actor-state-changed',
    actorId: PRIYA_ID,
    stateId: REASONING_STATE_ID,
  });
});

it('E-02: the next Priya menu offers the flag gated confirmation topic with its authored label while the session stays open', () => {
  const { game, state } = posterUseGame();

  game.submit(POSTER_USE);
  talkToPriya(game);

  expect(game.getViewData().conversation?.actorId).toBe(PRIYA_ID);
  expect(
    activeTopicsFor(authoredBundle, state, PRIYA_ID).map((entry) => entry.id),
  ).toContain(CONFIRM_TOPIC_ID);
  const labels =
    game.getViewData().conversation?.options.map((entry) => entry.label) ?? [];
  expect(labels).toContain(menuLabel(confirmPrompt()));
});

it('E-02: the authored Priya confirmation states the REASON record, the choice and the reason', () => {
  const { game, state } = posterUseGame();

  game.submit(POSTER_USE);
  talkToPriya(game);
  const events = selectTopicId(game, state, CONFIRM_TOPIC_ID);

  const authoredReply = confirmReply();
  const spokenEvents = events.filter((event) => event.type === 'npc-spoke');
  expect(spokenEvents).toHaveLength(1);
  expect(spokenEvents[0]).toEqual({
    type: 'npc-spoke',
    actorId: PRIYA_ID,
    text: authoredReply,
  });
});
