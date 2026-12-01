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
  DEFAULT_TOPIC_ID,
  defaultTopic,
  eventTypes,
  NODE_ID,
  node,
  npcBundle,
  npcDto,
  npcGameDependencies,
  npcState,
  spokenTexts,
  TALKING,
  topic,
  WHY_TOPIC_ID,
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

describe('DM-SEL-1: indexed picks keep node semantics (npcs.md §5)', () => {
  it('DM-SEL-1: a numbered pick of a node special topic exits only the node and keeps talking', async () => {
    const special = topic({
      id: WHY_TOPIC_ID,
      match: { kind: 'special', keywords: ['why'] },
      responses: ['Because binary matters.'],
    });
    const bundle = npcBundle({
      topics: [special, defaultTopic()],
      nodes: [node({ isSticky: false, topics: [special] })],
    });
    const state = npcState({
      npcs: {
        [ACTOR_ID]: npcDto({ stateId: TALKING, activeNodeId: NODE_ID }),
      },
    });
    const game = await loadGame(
      npcGameDependencies({
        bundle,
        state,
        command: { kind: 'look' },
        resolve: (raw) => resolveGameCommand(raw, state, bundle),
      }),
    );

    // The node topic is enumerated first, so "1" is the special topic.
    const events = game.submit('1');

    expect(events).toContainEqual({
      type: 'node-exited',
      actorId: ACTOR_ID,
    });
    expect(spokenTexts(events)).toContain('Because binary matters.');
    expect(eventTypes(events)).not.toContain('conversation-ended');
    expect(state.npcs[ACTOR_ID]?.stateId).toBe(TALKING);
  });

  it('DM-SEL-1: a numbered pick of the node default topic keeps the node open', async () => {
    const bundle = npcBundle({
      topics: [defaultTopic('Please answer the question.')],
      nodes: [node({ isSticky: false, defaultTopicId: DEFAULT_TOPIC_ID })],
    });
    const state = npcState({
      npcs: {
        [ACTOR_ID]: npcDto({ stateId: TALKING, activeNodeId: NODE_ID }),
      },
    });
    const game = await loadGame(
      npcGameDependencies({
        bundle,
        state,
        command: { kind: 'look' },
        resolve: (raw) => resolveGameCommand(raw, state, bundle),
      }),
    );

    // The default is the only enumerated topic, so "1" is that default.
    const events = game.submit('1');

    expect(events).not.toContainEqual({
      type: 'node-exited',
      actorId: ACTOR_ID,
    });
    expect(eventTypes(events)).not.toContain('conversation-ended');
    expect(state.npcs[ACTOR_ID]?.activeNodeId).toBe(NODE_ID);
    expect(spokenTexts(events)).toContain('Please answer the question.');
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
    expect(texts[0] ?? '').toBe('Choose a number from 1 to 2.');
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
