// Red tests for C-05 of slice-menu-speaker. A topic effect that changes an
// actor's authored presentation state must not clear the engine talking role
// while the conversation is still open (application-and-ui.md §7.2; npcs.md §2,
// §4, §7; storage-schema.md §3.2). The bus, clock, storage, random source and
// DOM are all injected fakes. Prompt and reply strings below are fixture
// values, not authored content copy.
import { expect, it } from 'vitest';
import { menuLabel } from '../../src/application/Game';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { GameEvent } from '../../src/core/events/GameEvent';
import { activeTopicsFor } from '../../src/core/npcs/TopicMenu';
import { actorState, npcBundle, topic } from '../fixtures/npcs';
import {
  INITIAL_STATE,
  TALKING_STATE,
  speakerGame,
} from '../fixtures/menuSpeaker';

const ACTOR_ID = 'npc-role-fixture';
const ACTOR_ALIAS = 'kofi';
const PRESENTATION_STATE = 'actorstate-fixture-presentation';
const PROMPT = '(Will you explain the card?)';
const REPLY = 'The fixture speaker answers the card.';

function roleBundle(): ContentBundle {
  const presentingTopic = topic({
    id: 'topic-role-default',
    match: { kind: 'askTell', objectIds: [] },
    responses: [REPLY],
    strategy: { kind: 'sequence' },
    prompt: PROMPT,
    effects: [
      {
        kind: 'set-actor-state',
        actorId: ACTOR_ID,
        stateId: PRESENTATION_STATE,
      },
    ],
  });
  const standingTopic = topic({
    id: 'topic-role-standing',
    match: { kind: 'askTell', objectIds: ['lamp'] },
    responses: ['The fixture speaker turns the crank.'],
    strategy: { kind: 'sequence' },
    prompt: '(Can you turn the crank?)',
  });
  return npcBundle({
    actors: [
      {
        id: ACTOR_ID,
        aliases: [ACTOR_ALIAS],
        initialStateId: INITIAL_STATE,
      },
    ],
    states: [
      actorState(INITIAL_STATE),
      actorState(TALKING_STATE),
      actorState(PRESENTATION_STATE),
    ],
    topics: [presentingTopic, standingTopic],
  });
}

function hasConversationEnded(events: readonly GameEvent[]): boolean {
  return events.some(
    (event) =>
      event.type === 'conversation-ended' && event.actorId === ACTOR_ID,
  );
}

it('C-05: an authored presentation state does not remove the talking role without conversation-ended', async () => {
  const bundle = roleBundle();
  const { game, state } = await speakerGame({ bundle, actorIds: [ACTOR_ID] });

  const talkEvents = game.submit('talk kofi');

  expect(hasConversationEnded(talkEvents)).toBe(false);
  expect(state.npcs[ACTOR_ID]?.stateId).toBe(TALKING_STATE);
  const view = game.getViewData();
  expect(view.conversation?.actorId).toBe(ACTOR_ID);
  expect(view.conversation?.options).toEqual(
    activeTopicsFor(bundle, state, ACTOR_ID).map((entry, index) => ({
      index: index + 1,
      label: menuLabel(entry.prompt),
    })),
  );

  const answerEvents = game.submit('1');

  expect(
    answerEvents.some(
      (event) =>
        event.type === 'npc-spoke' &&
        event.actorId === ACTOR_ID &&
        event.text === REPLY,
    ),
  ).toBe(true);
});

it('C-05: bye still restores the declared initial state after a presentation-state topic', async () => {
  const bundle = roleBundle();
  const { game, state } = await speakerGame({ bundle, actorIds: [ACTOR_ID] });

  game.submit('talk kofi');
  const events = game.submit('bye');

  expect(state.npcs[ACTOR_ID]?.stateId).toBe(INITIAL_STATE);
  expect(hasConversationEnded(events)).toBe(true);
  expect(game.getViewData().conversation).toBeUndefined();
});

it('C-05: leaving the room still restores the declared initial state after a presentation-state topic', async () => {
  const bundle = roleBundle();
  const { game, state } = await speakerGame({ bundle, actorIds: [ACTOR_ID] });

  game.submit('talk kofi');
  const events = game.submit('go north');

  expect(state.npcs[ACTOR_ID]?.stateId).toBe(INITIAL_STATE);
  expect(hasConversationEnded(events)).toBe(true);
  expect(game.getViewData().conversation).toBeUndefined();
});
