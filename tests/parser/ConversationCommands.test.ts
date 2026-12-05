// Matrix P-03 conversation command seam. Typed ask/tell are talk-to aliases and
// are covered by tests/parser/AskTellAliases.test.ts; this file keeps the
// remaining P-03 rows: a bare integer reads the session, quiz precedence
// survives, and the documented verbs stay canonical.
import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import { COMMAND_TABLE } from '../../src/core/commands/CommandTable';
import type { GameState } from '../../src/core/GameState';
import { topic } from '../fixtures/npcs';
import {
  DEFAULT_TOPIC_ID,
  FIRST_ACTOR_ID,
  seedConversation,
  sessionBundle,
  sessionState,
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

describe('conversation command seam (application-and-ui.md §5, npcs.md §3)', () => {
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
