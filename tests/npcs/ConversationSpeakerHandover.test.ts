// Red tests for C-01 and C-03 of slice-menu-speaker. The bus, clock, storage,
// random source and DOM are all injected fakes (npcs.md §4, §5, §8;
// application-and-ui.md §7.2; shared-rules.md §2).
//
// C-01 authority: docs/developer/npcs.md §4 step 1 records the second-talk
// handoff, so addressing an actor while another is talking ends the previous
// conversation. The singular ConversationView in application-and-ui.md §7.2
// explains why only the addressed actor may hold the talking state.
import { expect, it } from 'vitest';
import type { GameEvent } from '../../src/core/events/GameEvent';
import {
  EXIT_EFFECT_TEXT,
  FIRST_ACTOR_ID,
  INITIAL_STATE,
  SECOND_ACTOR_ID,
  eventTypes,
  messageTexts,
  speakerBundle,
  speakerGame,
  speakingActorIds,
} from '../fixtures/menuSpeaker';

function endedActors(events: readonly GameEvent[]): string[] {
  return events.flatMap((event) =>
    event.type === 'conversation-ended' ? [event.actorId] : [],
  );
}

it('C-01: a second talk ends the first conversation and leaves one speaking actor', async () => {
  const { game, state } = await speakerGame();

  game.submit('talk mateo');
  const events = game.submit('talk kofi');

  expect(speakingActorIds(state)).toEqual([SECOND_ACTOR_ID]);
  expect(state.npcs[FIRST_ACTOR_ID]?.stateId).toBe(INITIAL_STATE);
  expect(events).toContainEqual(
    expect.objectContaining({
      type: 'conversation-ended',
      actorId: FIRST_ACTOR_ID,
    }),
  );
  expect(events).toContainEqual(
    expect.objectContaining({
      type: 'conversation-started',
      actorId: SECOND_ACTOR_ID,
    }),
  );
});

it('C-01: a verb addressed to an already talking actor still ends the other stale speaker', async () => {
  const { game, state } = await speakerGame({
    talkingActorIds: [FIRST_ACTOR_ID, SECOND_ACTOR_ID],
  });

  const events = game.submit('talk kofi');

  expect(speakingActorIds(state)).toEqual([SECOND_ACTOR_ID]);
  expect(events).toContainEqual(
    expect.objectContaining({
      type: 'conversation-ended',
      actorId: FIRST_ACTOR_ID,
    }),
  );
  expect(state.npcs[FIRST_ACTOR_ID]?.stateId).toBe(INITIAL_STATE);
});

it('C-03: bye after a handover ends the single speaker and clears the view', async () => {
  const { game, state } = await speakerGame();

  game.submit('talk mateo');
  game.submit('talk kofi');
  const events = game.submit('bye');

  expect(endedActors(events)).toEqual([SECOND_ACTOR_ID]);
  expect(state.npcs[FIRST_ACTOR_ID]?.stateId).toBe(INITIAL_STATE);
  expect(state.npcs[SECOND_ACTOR_ID]?.stateId).toBe(INITIAL_STATE);
  expect(game.getViewData().conversation).toBeUndefined();
});

it('C-03: leaving the room after a handover ends the single speaker and clears the view', async () => {
  const { game, state } = await speakerGame();

  game.submit('talk mateo');
  game.submit('talk kofi');
  const events = game.submit('go north');

  expect(endedActors(events)).toEqual([SECOND_ACTOR_ID]);
  expect(state.npcs[FIRST_ACTOR_ID]?.stateId).toBe(INITIAL_STATE);
  expect(state.npcs[SECOND_ACTOR_ID]?.stateId).toBe(INITIAL_STATE);
  expect(game.getViewData().conversation).toBeUndefined();
});

it('C-03: farewell runs onExit, then exit-node, then conversation-ended, then restores the initial state', async () => {
  const { game, state } = await speakerGame({
    bundle: speakerBundle({ includeNode: true }),
    talkingActorIds: [SECOND_ACTOR_ID],
    nodeActorId: SECOND_ACTOR_ID,
  });

  const events = game.submit('bye');
  const types = eventTypes(events);
  const exitEffectIndex = messageTexts(events).indexOf(EXIT_EFFECT_TEXT);
  const nodeExitedIndex = types.indexOf('node-exited');
  const endedIndex = types.indexOf('conversation-ended');
  const restoredIndex = events.findIndex(
    (event) =>
      event.type === 'actor-state-changed' &&
      event.actorId === SECOND_ACTOR_ID &&
      event.stateId === INITIAL_STATE,
  );

  expect(exitEffectIndex).toBeGreaterThanOrEqual(0);
  expect(nodeExitedIndex).toBeGreaterThan(exitEffectIndex);
  expect(endedIndex).toBeGreaterThan(nodeExitedIndex);
  expect(restoredIndex).toBeGreaterThan(endedIndex);
  expect(state.npcs[SECOND_ACTOR_ID]?.stateId).toBe(INITIAL_STATE);
});
