// Red tests for DM-VIEW-2 (gap 5). While a quiz is active the numbered
// conversation menu is suppressed, but the talking chrome and the quiz view
// remain. Canonical contracts: application-and-ui.md §7.2 (view data owns
// ConversationView.options and the Talking with X. chrome) and §5 (quiz
// precedence for a bare number while a quiz runs). The bus, storage, clock and
// random source are the deterministic in memory fixtures.
import { describe, expect, it } from 'vitest';
import { menuLabel, type Game } from '../../src/application/Game';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { GameState } from '../../src/core/GameState';
import { activeTopicsFor } from '../../src/core/npcs/TopicMenu';
import { loadGame, npcGameDependencies, TALKING } from '../fixtures/npcs';
import {
  W7_AI_ID,
  W7_QUIZ_ID,
  w7KeywordTopics,
  w7QuizBundle,
  w7QuizState,
} from '../fixtures/wardW7Fixes';

async function talkingGame(
  isQuizActive: boolean,
  hasEmptyQuestionIds = false,
): Promise<{
  game: Game;
  state: GameState;
  bundle: ContentBundle;
}> {
  const topics = w7KeywordTopics().map((entry) => {
    const prompt = entry.responses[0];
    return { ...entry, ...(prompt !== undefined && { prompt }) };
  });
  const bundle = w7QuizBundle(topics);
  const quizState = w7QuizState(
    isQuizActive ? { activeQuizId: W7_QUIZ_ID } : {},
  );
  const npc = quizState.npcs[W7_AI_ID];
  if (npc === undefined) {
    throw new Error(
      `Fixture actor ${W7_AI_ID} is missing from the quiz state.`,
    );
  }
  const state: GameState = {
    ...quizState,
    quiz: hasEmptyQuestionIds
      ? { ...quizState.quiz, questionIds: [] }
      : quizState.quiz,
    npcs: { ...quizState.npcs, [W7_AI_ID]: { ...npc, stateId: TALKING } },
  };
  const game = await loadGame(
    npcGameDependencies({
      bundle,
      state,
      command: { kind: 'talk-to', actorId: W7_AI_ID },
    }),
  );
  return { game, state, bundle };
}

describe('quiz menu suppression (DM-VIEW-2, application-and-ui.md §7.2 and §5)', () => {
  it('DM-VIEW-2: an active quiz empties the conversation options while the talking view and quiz view remain', async () => {
    const { game, state } = await talkingGame(true);

    const view = game.getViewData();

    expect(view.conversation, 'the Talking with X. chrome stays').toBeDefined();
    expect(view.conversation?.actorId).toBe(W7_AI_ID);
    expect(
      view.activeQuiz?.quizId,
      'the quiz view pins the suppression state',
    ).toBe(W7_QUIZ_ID);
    expect(
      view.conversation?.options,
      'the numbered menu is suppressed',
    ).toEqual([]);
    // Reading the view must not end the attempt or leave the conversation.
    expect(state.quiz.activeQuizId).toBe(W7_QUIZ_ID);
    expect(state.npcs[W7_AI_ID]?.stateId).toBe(TALKING);
  });

  it('DM-VIEW-2: an active quiz id with an empty question list still suppresses the menu', async () => {
    const { game, state } = await talkingGame(true, true);

    const view = game.getViewData();

    expect(view.conversation?.actorId).toBe(W7_AI_ID);
    expect(
      view.conversation?.options,
      'the menu follows the quiz-active state that gives a bare number answer precedence',
    ).toEqual([]);
    expect(state.quiz.activeQuizId).toBe(W7_QUIZ_ID);
    expect(state.quiz.questionIds).toEqual([]);
    expect(state.npcs[W7_AI_ID]?.stateId).toBe(TALKING);
  });

  it('DM-VIEW-2: the same talking actor keeps a populated menu when no quiz is active', async () => {
    const { game, state, bundle } = await talkingGame(false);

    const view = game.getViewData();
    const expectedOptions = activeTopicsFor(bundle, state, W7_AI_ID).map(
      (topic, index) => ({
        index: index + 1,
        label: menuLabel(topic.prompt),
      }),
    );

    expect(view.conversation, 'the Talking with X. chrome stays').toBeDefined();
    expect(
      view.activeQuiz,
      'no quiz is active in the control case',
    ).toBeUndefined();
    expect(view.conversation?.options).toEqual(expectedOptions);
    expect(state.quiz.activeQuizId).toBeUndefined();
    expect(state.npcs[W7_AI_ID]?.stateId).toBe(TALKING);
  });
});
