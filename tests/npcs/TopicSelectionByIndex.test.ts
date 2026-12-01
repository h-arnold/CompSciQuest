// Red tests for the DM-C select-topic command (matrix rows DM-SEL-1 to
// DM-SEL-4). A bare integer while a conversation is active selects the topic
// at that index through the same enumeration the view rendered; with no
// conversation it stays a friendly unknown; an out-of-range index is refused
// without ending the conversation or counting a topic use; and a quiz keeps
// bare-number answer precedence even when a conversation is also active.
import { describe, expect, it } from 'vitest';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { Command } from '../../src/core/commands/Command';
import type { GameState } from '../../src/core/GameState';
import type { GameEvent } from '../../src/core/events/GameEvent';
import { loadGame } from '../fixtures/persistence';
import {
  ACTOR_ID,
  npcBundle,
  npcDto,
  npcGameDependencies,
  npcState,
  TALKING,
  topic,
} from '../fixtures/npcs';
import { makeParserBundle, makeParserState } from '../fixtures/parser';
import { loadSeam } from '../fixtures/seams';
import { resolveGameCommand } from '../../src/application/commandResolution';

type GameCommandResolver = (
  raw: string,
  state: GameState,
  bundle: ContentBundle,
) => Command;

function snapshotState(state: GameState): string {
  return JSON.stringify({
    npcs: state.npcs,
    flags: state.flags,
    inventory: state.player.inventory,
  });
}

function messageTexts(events: readonly GameEvent[]): string[] {
  return events.flatMap((event) =>
    event.type === 'message' ? [event.text] : [],
  );
}

async function loadResolver(): Promise<GameCommandResolver> {
  return loadSeam<GameCommandResolver>(
    '../../src/application/commandResolution',
    'resolveGameCommand',
    'application-and-ui.md §5 (pending select-topic amendment); plan slice DM-C',
  );
}

describe('DM-SEL-1: a bare integer while talking selects the indexed topic exactly', () => {
  it('DM-SEL-1: the resolver emits select-topic carrying the bare number, with no free-text re-matching', async () => {
    const resolve = await loadResolver();
    const state = makeParserState({
      npcs: { 'npc-1': npcDto() },
    });
    const bundle = makeParserBundle();
    const before = JSON.stringify(state);

    expect(resolve('2', state, bundle)).toEqual({
      kind: 'select-topic',
      index: 2,
    });
    expect(JSON.stringify(state)).toBe(before);
  });

  it('DM-SEL-1: submitting 2 drives the second enumerated topic and records its use', async () => {
    const firstTopic = topic({
      id: 'topic-first',
      responses: ['First response.'],
    });
    const secondTopic = topic({
      id: 'topic-second',
      responses: ['Second response.'],
    });
    const bundle = npcBundle({ topics: [firstTopic, secondTopic] });
    const state = npcState({
      npcs: { [ACTOR_ID]: npcDto({ stateId: TALKING }) },
    });
    const game = await loadGame(
      npcGameDependencies({
        bundle,
        state,
        command: { kind: 'look' },
        resolve: (raw) => resolveGameCommand(raw, state, bundle),
      }),
    );

    const events = game.submit('2');

    expect(events).toContainEqual({
      type: 'npc-spoke',
      actorId: ACTOR_ID,
      text: 'Second response.',
    });
    expect(state.npcs[ACTOR_ID]?.topicUses['topic-second']).toBe(1);
  });
});

describe('DM-SEL-2: a bare number with no conversation stays a friendly unknown', () => {
  it('DM-SEL-2: the resolver returns unknown and leaves state unchanged', async () => {
    const resolve = await loadResolver();
    const state = makeParserState();
    const bundle = makeParserBundle();
    const before = JSON.stringify(state);

    expect(resolve('2', state, bundle)).toEqual({ kind: 'unknown', raw: '2' });
    expect(JSON.stringify(state)).toBe(before);
  });
});

describe('DM-SEL-3: an out-of-range index is refused without ending the conversation', () => {
  it('DM-SEL-3: submitting 3 with two active topics names the valid range, keeps the conversation open and changes no state', async () => {
    const firstTopic = topic({
      id: 'topic-first',
      responses: ['First response.'],
    });
    const effectTopic = topic({
      id: 'topic-effect',
      responses: ['Effect response.'],
      effects: [{ kind: 'set-flag', flag: 'selected', value: true }],
    });
    const bundle = npcBundle({ topics: [firstTopic, effectTopic] });
    const state = npcState({
      npcs: { [ACTOR_ID]: npcDto({ stateId: TALKING }) },
    });
    const game = await loadGame(
      npcGameDependencies({
        bundle,
        state,
        command: { kind: 'look' },
        resolve: (raw) => resolveGameCommand(raw, state, bundle),
      }),
    );
    const before = snapshotState(state);

    const events = game.submit('3');

    const texts = messageTexts(events);
    expect(texts).toHaveLength(1);
    expect(texts[0] ?? '').toMatch(/1/);
    expect(texts[0] ?? '').toMatch(/2/);
    expect(events).not.toContainEqual({
      type: 'npc-spoke',
      actorId: ACTOR_ID,
      text: 'Effect response.',
    });
    expect(state.npcs[ACTOR_ID]?.stateId).toBe(TALKING);
    expect(state.npcs[ACTOR_ID]?.topicUses).toEqual({});
    expect(state.flags['selected']).not.toBe(true);
    expect(snapshotState(state)).toBe(before);
  });
});

describe('DM-SEL-4: quiz-active bare numbers keep answer precedence', () => {
  it('DM-SEL-4: a bare 2 resolves to answer even when a conversation is also active', async () => {
    const resolve = await loadResolver();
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
    const before = JSON.stringify(state);

    expect(resolve('2', state, bundle)).toEqual({ kind: 'answer', option: 2 });
    expect(JSON.stringify(state)).toBe(before);
  });
});
