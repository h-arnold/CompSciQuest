// Red tests for P-01 of slice-menu-speaker. A bare integer while one actor is
// talking resolves to select-topic and answers that speaker's enumerated topic
// (application-and-ui.md §5.2, §7.2; npcs.md §5). Quiz numbers keep answer
// precedence, an idle integer stays unknown, and an out-of-range index is
// refused with the friendly range message and no state change.
import { expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import type { GameState } from '../../src/core/GameState';
import { activeTopicsFor } from '../../src/core/npcs/TopicMenu';
import { npcDto } from '../fixtures/npcs';
import { makeParserBundle, makeParserState } from '../fixtures/parser';
import {
  FIRST_ACTOR_ID,
  SECOND_ACTOR_ID,
  speakerGame,
} from '../fixtures/menuSpeaker';

function stateSnapshot(state: GameState): string {
  return JSON.stringify({
    npcs: state.npcs,
    flags: state.flags,
    inventory: state.player.inventory,
  });
}

it('P-01: a bare integer answers the active speaker enumerated topic', async () => {
  const { game, state, bundle } = await speakerGame();

  game.submit('talk mateo');
  game.submit('talk kofi');
  const active = activeTopicsFor(bundle, state, SECOND_ACTOR_ID);
  const secondTopic = active[1];
  expect(secondTopic?.responses[0]).toBeDefined();

  const events = game.submit('2');

  expect(
    events.some(
      (event) =>
        event.type === 'npc-spoke' &&
        event.actorId === SECOND_ACTOR_ID &&
        event.text === secondTopic?.responses[0],
    ),
  ).toBe(true);
  expect(state.npcs[SECOND_ACTOR_ID]?.topicUses[secondTopic?.id ?? '']).toBe(1);
  expect(state.npcs[FIRST_ACTOR_ID]?.topicUses).toEqual({});
});

it('P-01: a bare integer keeps answer precedence while a quiz is active', () => {
  const state = makeParserState({
    quiz: {
      activeQuizId: 'quiz-stub',
      questionIds: ['question-stub'],
      index: 0,
      correctCount: 0,
      answers: [],
    },
    npcs: { 'npc-1': npcDto() },
  });
  const bundle = makeParserBundle();
  const before = stateSnapshot(state);

  expect(resolveGameCommand('2', state, bundle)).toEqual({
    kind: 'answer',
    option: 2,
  });
  expect(stateSnapshot(state)).toBe(before);
});

it('P-01: a bare integer with no conversation stays unknown', () => {
  const state = makeParserState();
  const bundle = makeParserBundle();
  const before = stateSnapshot(state);

  expect(resolveGameCommand('2', state, bundle)).toEqual({
    kind: 'unknown',
    raw: '2',
  });
  expect(stateSnapshot(state)).toBe(before);
});

it('P-01: an out-of-range index is refused without changing state', async () => {
  const { game, state } = await speakerGame({
    talkingActorIds: [SECOND_ACTOR_ID],
  });
  const before = stateSnapshot(state);

  const events = game.submit('9');

  expect(
    events.some(
      (event) =>
        event.type === 'message' &&
        event.text === 'Choose a number from 1 to 2.',
    ),
  ).toBe(true);
  expect(stateSnapshot(state)).toBe(before);
});
