// Red tests for authored presentation state (plan §1 item 1 and §2 Lifecycle;
// matrix E-01). A topic effect changes the authored state while the session
// stays open; no engine talking role exists to lose, and the authored state
// survives the conversation unchanged.
import { expect, it } from 'vitest';
import type { GameEvent } from '../../src/core/events/GameEvent';
import { topic } from '../fixtures/npcs';
import {
  conversationOf,
  DEFAULT_TOPIC_ID,
  FIRST_ACTOR_ID,
  PRESENTATION_STATE_ID,
  sessionBundle,
  sessionGame,
  sessionState,
  spokenOf,
} from '../fixtures/conversationSession';

const INTRO = 'The fixture speaker sets out the record.';
const DEFAULT_REPLY = 'The fixture speaker changes the subject.';

function presentationBundle() {
  return sessionBundle({
    topics: [
      topic({
        id: 'topic-present',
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
      }),
      topic({
        id: DEFAULT_TOPIC_ID,
        match: { kind: 'askTell', objectIds: [] },
        responses: [DEFAULT_REPLY],
        strategy: { kind: 'sequence' },
      }),
    ],
  });
}

function talkingRoleChanges(events: readonly GameEvent[]): GameEvent[] {
  return events.filter(
    (event) =>
      event.type === 'actor-state-changed' && event.stateId === 'talking',
  );
}

it('E-01: a set-actor-state topic keeps the menu open and the authored state persists through and after the conversation', () => {
  const bundle = presentationBundle();
  const state = sessionState();
  const { game } = sessionGame({ bundle, state });
  game.submit('talk guide');

  const events = game.submit('1');

  expect(spokenOf(events)).toContain(INTRO);
  expect(
    state.npcs[FIRST_ACTOR_ID]?.stateId,
    'the authored presentation state is written by the topic effect',
  ).toBe(PRESENTATION_STATE_ID);
  expect(
    talkingRoleChanges(events),
    'there is no engine talking role to restore',
  ).toEqual([]);
  expect(conversationOf(state)?.actorId, 'the menu stays open').toBe(
    FIRST_ACTOR_ID,
  );
  expect(game.getViewData().conversation?.options.length).toBeGreaterThan(0);

  const farewell = game.submit('bye');

  expect(conversationOf(state)).toBeUndefined();
  expect(
    state.npcs[FIRST_ACTOR_ID]?.stateId,
    'the authored state is not reset to initialStateId on close',
  ).toBe(PRESENTATION_STATE_ID);
  expect(
    talkingRoleChanges(farewell),
    'closing never writes a talking role either',
  ).toEqual([]);
});
