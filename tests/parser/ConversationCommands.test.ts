// Red tests for retired command forms (plan §1 items 2 and 8; matrix P-03).
// Typed ask/tell leave the canonical verb table and fall to the standard
// unknown reply; a bare integer reads the session; quiz precedence survives.
import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import { COMMAND_TABLE } from '../../src/core/commands/CommandTable';
import { UNKNOWN_COMMAND_MESSAGE } from '../../src/core/commands/verbs/index';
import type { GameState } from '../../src/core/GameState';
import { topic } from '../fixtures/npcs';
import {
  conversationOf,
  DEFAULT_TOPIC_ID,
  FIRST_ACTOR_ID,
  messagesOf,
  seedConversation,
  sessionBundle,
  sessionGame,
  sessionState,
  spokenOf,
} from '../fixtures/conversationSession';

function commandBundle() {
  return sessionBundle({
    topics: [
      topic({
        id: DEFAULT_TOPIC_ID,
        match: { kind: 'askTell', objectIds: [] },
        responses: ['The fixture speaker replies.'],
        strategy: { kind: 'sequence' },
      }),
    ],
  });
}

function withQuiz(state: GameState): GameState {
  (state.quiz as { activeQuizId?: string }).activeQuizId = 'quiz-1';
  return state;
}

describe('retired conversation commands (application-and-ui.md §5, npcs.md §3)', () => {
  it('P-03: typed ask falls to the standard unknown reply with no bespoke nudge', () => {
    const bundle = commandBundle();
    const state = sessionState();
    const { game } = sessionGame({ bundle, state });
    const before = JSON.stringify(state.npcs);

    const events = game.submit('ask guide about lamp');

    expect(messagesOf(events)).toEqual([UNKNOWN_COMMAND_MESSAGE]);
    expect(spokenOf(events)).toEqual([]);
    expect(JSON.stringify(state.npcs)).toBe(before);
    expect(conversationOf(state)).toBeUndefined();
  });

  it('P-03: typed tell falls to the same standard unknown reply', () => {
    const bundle = commandBundle();
    const state = sessionState();
    const { game } = sessionGame({ bundle, state });

    const events = game.submit('tell guide lamp');

    expect(messagesOf(events)).toEqual([UNKNOWN_COMMAND_MESSAGE]);
    expect(spokenOf(events)).toEqual([]);
  });

  it('P-03: a bare integer needs an open session to mean select-topic', () => {
    const bundle = commandBundle();
    const withoutSession = sessionState();
    const withSession = seedConversation(sessionState(), FIRST_ACTOR_ID);

    expect(resolveGameCommand('1', withoutSession, bundle)).toEqual({
      kind: 'unknown',
      raw: '1',
    });
    expect(resolveGameCommand('1', withSession, bundle)).toEqual({
      kind: 'select-topic',
      index: 1,
    });
  });

  it('P-03: a bare integer during a quiz stays an answer', () => {
    const bundle = commandBundle();
    const state = withQuiz(seedConversation(sessionState(), FIRST_ACTOR_ID));

    expect(resolveGameCommand('2', state, bundle)).toEqual({
      kind: 'answer',
      option: 2,
    });
  });

  it('P-03: ask and tell are absent from the canonical verb table', () => {
    const verbs = COMMAND_TABLE.map((entry) => entry.verb);

    expect(verbs).not.toContain('ask');
    expect(verbs).not.toContain('tell');
  });

  it('P-03: the remaining verb table keeps the documented commands', () => {
    const verbs = COMMAND_TABLE.map((entry) => entry.verb);

    for (const verb of [
      'go',
      'take',
      'drop',
      'examine',
      'talk-to',
      'give',
      'show',
      'bye',
      'answer',
      'hint',
    ]) {
      expect(verbs, `${verb} must remain a canonical verb`).toContain(verb);
    }
  });
});
