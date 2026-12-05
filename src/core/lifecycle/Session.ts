// Canonical signature from application-and-ui.md §8. The session observes the
// buffered turn and owns the end-state transitions (§11), never re-announcing
// an end state on restore.
import type { ContentBundle } from '../../content/ContentBundle';
import type { GameState } from '../GameState';
import type { GameEvent } from '../events/GameEvent';
import {
  conversationOf,
  setConversation,
} from '../npcs/conversation-flow/ConversationState';
import type { SessionStatus } from '../SessionStatus';
import type { SpecTopic } from '../scoring/SpecTopic';

export interface Session {
  observe(events: readonly GameEvent[]): readonly GameEvent[];
  newGame(): void;
}

function winSetTopics(bundle: ContentBundle): readonly SpecTopic[] {
  return bundle.areas.all
    .flatMap((area) => bundle.specTopics.getByAreaId(area.worldId, area.id))
    .filter(
      (topic) => topic.status === 'covered' && topic.evidence.trim() !== '',
    );
}

export function isWon(state: GameState, bundle: ContentBundle): boolean {
  const completed = new Set(
    state.progress.flatMap((entry) => entry.completedTopics),
  );
  return winSetTopics(bundle).every((topic) => completed.has(topic.id));
}

// Only a quiz whose topic is in the win set (covered with evidence) can hold
// back the win: the authored path passes all eight before the end state
// (walkthrough §2 step 18). The ward quiz maps to the in-progress
// tutorial-mechanics topic, so it stays optional. Flags record passes across
// turns; an event covers the same batch.
function areQuizzesPassed(
  state: GameState,
  bundle: ContentBundle,
  events: readonly GameEvent[],
): boolean {
  const passed = new Set<string>();
  for (const [flag, value] of Object.entries(state.flags)) {
    const prefix = 'quiz-passed:';
    if (value && flag.startsWith(prefix)) passed.add(flag.slice(prefix.length));
  }
  for (const event of events) {
    if (event.type === 'quiz-ended' && event.passed) passed.add(event.quizId);
  }
  const winSet = new Set(winSetTopics(bundle).map((topic) => topic.id));
  return bundle.quizzes.all
    .filter((quiz) => quiz.questionIds.length > 0 && winSet.has(quiz.topicId))
    .every((quiz) => passed.has(quiz.id));
}

export function createSession(
  state: GameState,
  bundle: ContentBundle,
): Session {
  const setStatus = (status: SessionStatus): void => {
    (state as { status: SessionStatus }).status = status;
  };

  const closeConversation = (reason: string, emitted: GameEvent[]): void => {
    const actorId = conversationOf(state)?.actorId;
    if (actorId === undefined) return;
    setConversation(state, undefined);
    emitted.push({ type: 'conversation-ended', actorId, reason });
  };

  return {
    observe(events: readonly GameEvent[]): readonly GameEvent[] {
      const emitted = [...events];
      if (state.status !== 'playing') return emitted;
      if (state.player.lives <= 0) {
        setStatus('lost');
        closeConversation('game over', emitted);
        emitted.push({
          type: 'game-over',
          reason: 'lives exhausted',
          finalScore: state.score,
        });
        return emitted;
      }
      if (isWon(state, bundle) && areQuizzesPassed(state, bundle, events)) {
        setStatus('won');
        closeConversation('game won', emitted);
        emitted.push({ type: 'game-won', finalScore: state.score });
      }
      return emitted;
    },
    newGame(): void {
      setStatus('playing');
      (state.player as { lives: number }).lives = 3;
      (state as { turn: number }).turn = 0;
    },
  };
}
