// W7-F5 — Game.submit publishes a transcript, and only the first
// `topic-completed` notice for a topic may reach that transcript. The full batch
// still passes through score.observe and session.observe, so puzzle awards are
// never lost. All collaborators are injected in-memory fakes.
import { describe, expect, it } from 'vitest';
import type { Game } from '../../src/application/Game';
import type { ContentBundle } from '../../src/content/ContentBundle';
import { createEffectApplier } from '../../src/core/effects/EffectApplier';
import type { Effect } from '../../src/core/effects/Effect';
import type { GameEvent } from '../../src/core/events/GameEvent';
import type { AreaProgress, GameState } from '../../src/core/GameState';
import type { Puzzle } from '../../src/core/puzzles/Puzzle';
import { createScoreTracker } from '../../src/core/scoring/ScoreTracker';
import {
  DOOR_FLAG,
  loadConditionEvaluatorFactory,
  loadPuzzleSystemFactory,
  mechanicsBundle,
  mechanicsState,
  PUZZLE_ID,
  puzzle,
  SECOND_PUZZLE_ID,
  TOPIC_ID,
  turnContext,
} from '../fixtures/mechanics';
import { FakeRandom } from '../fixtures/persistence';
import {
  loadGameWithPhases,
  makeTurnDependencies,
  phaseFakes,
} from '../fixtures/turn';

type CompletionEvent = Extract<GameEvent, { type: 'topic-completed' }>;
type ScoreEvent = Extract<GameEvent, { type: 'score-changed' }>;

const SECOND_FLAG = 'second-door-flag';

function freshProgress(): readonly AreaProgress[] {
  return [
    {
      worldId: 'world-stub',
      areaId: 'area-stub',
      visitedRooms: ['room-stub-start'],
      completedTopics: [],
      earnedScore: 0,
      maxScore: 10,
    },
  ];
}

function completionsFor(
  batch: readonly GameEvent[],
  topicId: string,
): readonly CompletionEvent[] {
  return batch.filter(
    (event): event is CompletionEvent =>
      event.type === 'topic-completed' && event.topicId === topicId,
  );
}

function awardsFor(batch: readonly GameEvent[]): readonly ScoreEvent[] {
  return batch.filter(
    (event): event is ScoreEvent => event.type === 'score-changed',
  );
}

async function gameFor(state: GameState, bundle: ContentBundle): Promise<Game> {
  const createEvaluator = await loadConditionEvaluatorFactory();
  const createPuzzles = await loadPuzzleSystemFactory();
  const applier = createEffectApplier(state, {
    random: new FakeRandom([0]),
  });
  const system = createPuzzles({
    bundle,
    evaluator: createEvaluator(),
    random: new FakeRandom([0]),
    applier,
  });
  const calls: string[] = [];
  return loadGameWithPhases(
    makeTurnDependencies(calls, {
      ...phaseFakes(calls),
      initialState: state,
      apply: (effect: Effect): readonly GameEvent[] => [
        ...applier.apply(effect),
      ],
      react: () => system.react(turnContext(state, { bundle }), []),
      score: createScoreTracker(state, { bundle }),
    }),
  );
}

describe('W7-F5 — published topic completion notices', () => {
  it('W7-F5: the first completion of a topic publishes exactly one topic-completed notice', async () => {
    const state = mechanicsState({
      flags: { [DOOR_FLAG]: true },
      puzzles: { [PUZZLE_ID]: { phase: 'unsolved' } },
      progress: freshProgress(),
    });
    const definition = puzzle({ topicId: TOPIC_ID, score: 0, onSolve: [] });
    const bundle = mechanicsBundle([], [definition]);
    const livesBefore = state.player.lives;
    const game = await gameFor(state, bundle);

    const batch = game.submit('look');

    expect(completionsFor(batch, TOPIC_ID)).toHaveLength(1);
    expect(state.progress[0]?.completedTopics).toEqual([TOPIC_ID]);
    expect(state.player.lives).toBe(livesBefore);
  });

  it('W7-F5: a repeat completion publishes no second notice while the puzzle still solves', async () => {
    // The default fixture progress already contains TOPIC_ID, standing in for
    // the quiz having completed `tutorial-mechanics` on an earlier turn.
    const state = mechanicsState({
      flags: { [DOOR_FLAG]: true },
      puzzles: { [PUZZLE_ID]: { phase: 'unsolved' } },
    });
    expect(state.progress[0]?.completedTopics).toContain(TOPIC_ID);
    const definition = puzzle({ topicId: TOPIC_ID, score: 0, onSolve: [] });
    const bundle = mechanicsBundle([], [definition]);
    const livesBefore = state.player.lives;
    const game = await gameFor(state, bundle);

    const batch = game.submit('look');

    expect(completionsFor(batch, TOPIC_ID)).toHaveLength(0);
    expect(state.puzzles[PUZZLE_ID]?.phase).toBe('solved');
    expect(
      state.progress[0]?.completedTopics.filter((id) => id === TOPIC_ID),
    ).toHaveLength(1);
    expect(state.player.lives).toBe(livesBefore);
  });

  it('W7-F5: separate-turn completions of one covered topic still publish both score awards', async () => {
    const state = mechanicsState({
      flags: { [DOOR_FLAG]: true },
      puzzles: {
        [PUZZLE_ID]: { phase: 'unsolved' },
        [SECOND_PUZZLE_ID]: { phase: 'unsolved' },
      },
      progress: freshProgress(),
    });
    const definitions: readonly Puzzle[] = [
      puzzle({
        id: PUZZLE_ID,
        topicId: TOPIC_ID,
        score: 2,
        requirements: [{ kind: 'flag-set', flag: DOOR_FLAG }],
        onSolve: [{ kind: 'complete-topic', topicId: TOPIC_ID }],
      }),
      puzzle({
        id: SECOND_PUZZLE_ID,
        topicId: TOPIC_ID,
        score: 3,
        requirements: [{ kind: 'flag-set', flag: SECOND_FLAG }],
        onSolve: [{ kind: 'complete-topic', topicId: TOPIC_ID }],
      }),
    ];
    const bundle = mechanicsBundle([], definitions);
    const livesBefore = state.player.lives;
    const game = await gameFor(state, bundle);

    const first = game.submit('look');
    expect(completionsFor(first, TOPIC_ID)).toHaveLength(1);
    expect(awardsFor(first).map((event) => event.delta)).toEqual([2]);

    Object.assign(state.flags, { [SECOND_FLAG]: true });
    const second = game.submit('look');
    expect(completionsFor(second, TOPIC_ID)).toHaveLength(0);
    expect(awardsFor(second).map((event) => event.delta)).toEqual([3]);

    expect(state.progress[0]?.earnedScore).toBe(5);
    expect(
      state.progress[0]?.completedTopics.filter((id) => id === TOPIC_ID),
    ).toHaveLength(1);
    expect(state.player.lives).toBe(livesBefore);
  });
});
