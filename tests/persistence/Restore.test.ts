// Restore-time derivation contracts (S-PERSIST-11, S-PERSIST-12).
import { describe, expect, it } from 'vitest';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { Quiz } from '../../src/core/combat/Quiz';
import type { QuizQuestion } from '../../src/core/combat/QuizQuestion';
import {
  FixedClock,
  MemoryStorage,
  RecordingBus,
  catalogueOf,
  loadGame,
  loadSaveManager,
  makeBundle,
  makeEnvelope,
  makeGameDependencies,
  makeStateDto,
  makeTopic,
} from '../fixtures/persistence';

const OPTIONAL_TOPIC_ID = 'topic-tutorial';
const OPTIONAL_QUIZ_ID = 'quiz-assistance-orientation';
const OPTIONAL_QUESTION_ID = 'question-orientation';

function dependencies(bundle = makeBundle()) {
  return {
    storage: new MemoryStorage(),
    clock: new FixedClock(),
    bundle,
  };
}

// Boot path seam: a real SaveManager over recording storage, so Continue is
// observed through the same restore seam as load, import and slot-load.
async function bootGame(bundle = makeBundle()) {
  const storage = new MemoryStorage();
  const manager = await loadSaveManager({
    storage,
    clock: new FixedClock(),
    bundle,
  });
  const bus = new RecordingBus();
  const game = await loadGame(
    makeGameDependencies({ saveManager: manager, bus, storage, bundle }),
  );
  return { game, bus, storage };
}

describe('restore-time derivation', () => {
  it('S-PERSIST-11: maxScore is refreshed from SpecTopicCatalogue.getByAreaId, saved value is only a fallback', async () => {
    const changedContent = makeBundle({
      topics: [makeTopic({ maxScore: 25 })],
    });
    const manager = await loadSaveManager(dependencies(changedContent));

    const restored = manager.restore(
      makeEnvelope(makeStateDto()), // saved maxScore is 10
    );

    expect(restored.progress[0]?.maxScore).toBe(25);
  });

  it('S-PERSIST-12: won and lost statuses round-trip without emitting game-won or game-over again', async () => {
    const manager = await loadSaveManager(dependencies());

    for (const status of ['won', 'lost'] as const) {
      const bus = new RecordingBus();
      const game = await loadGame(
        makeGameDependencies({ saveManager: manager, bus }),
      );

      game.continueGame(makeEnvelope(makeStateDto({ status })));

      expect(game.getViewData().status).toBe(status);
      expect(
        bus.events.some(
          (event) => event.type === 'game-won' || event.type === 'game-over',
        ),
      ).toBe(false);
    }
  });

  it('W7QW-06: restore derives won when win-set topics are complete and an optional quiz has questions but no recorded attempt', async () => {
    const bundle: ContentBundle = {
      ...makeBundle({
        topics: [
          makeTopic(),
          makeTopic({
            id: OPTIONAL_TOPIC_ID,
            title: 'Tutorial mechanics',
            status: 'in progress',
            evidence: 'The ward is a non-assessed controls tutorial.',
          }),
        ],
      }),
      quizzes: catalogueOf<Quiz>([
        {
          id: OPTIONAL_QUIZ_ID,
          actorId: 'npc-1',
          topicId: OPTIONAL_TOPIC_ID,
          score: 0,
          questionIds: [OPTIONAL_QUESTION_ID],
          passMark: 1,
          onPass: [],
          onFail: [],
        },
      ]),
      questions: catalogueOf<QuizQuestion>([
        {
          id: OPTIONAL_QUESTION_ID,
          prompt: 'Which control moves you?',
          options: ['The arrow keys', 'Nothing'],
          correctOptionIds: [0],
          explanation: 'The arrow keys move you.',
        },
      ]),
    };
    const dto = makeStateDto({
      status: 'playing',
      quizAttempts: {},
      progress: [
        {
          worldId: 'world-stub',
          areaId: 'area-stub',
          visitedRooms: [],
          completedTopics: ['topic-1'],
          earnedScore: 4,
          maxScore: 10,
        },
      ],
    });
    const manager = await loadSaveManager(dependencies(bundle));

    const restored = manager.restore(makeEnvelope(dto));

    expect(restored.status).toBe('won');
    expect(restored.flags[`quiz-passed:${OPTIONAL_QUIZ_ID}`]).toBeUndefined();
    expect(restored.quizAttempts[OPTIONAL_QUIZ_ID]).toBeUndefined();

    const bus = new RecordingBus();
    const game = await loadGame(
      makeGameDependencies({ saveManager: manager, bus, bundle }),
    );
    game.continueGame(manager.buildDto(restored));

    expect(game.getViewData().status).toBe('won');
    expect(
      bus.events.some(
        (event) => event.type === 'game-won' || event.type === 'game-over',
      ),
    ).toBe(false);
  });

  it('I23-BOOT: continueGame refreshes stale maxScore from the catalogue', async () => {
    const bundle = makeBundle({ topics: [makeTopic({ maxScore: 25 })] });
    const { game } = await bootGame(bundle);

    game.continueGame(makeEnvelope(makeStateDto()));

    expect(game.getViewData().areas[0]?.maxScore).toBe(25);
  });

  it('I23-BOOT: continueGame derives won silently for a completed playing save', async () => {
    const { game, bus } = await bootGame();
    const dto = makeStateDto({ status: 'playing', quizAttempts: {} });

    const before = bus.events.length;
    game.continueGame(makeEnvelope(dto));

    expect(game.getViewData().status).toBe('won');
    const batch = bus.events.slice(before);
    expect(batch.some((event) => event.type === 'game-won')).toBe(false);
  });

  it('I23-BOOT: continueGame preserves recorded won and lost statuses silently', async () => {
    for (const status of ['won', 'lost'] as const) {
      const { game, bus } = await bootGame();
      const before = bus.events.length;

      game.continueGame(makeEnvelope(makeStateDto({ status })));

      expect(game.getViewData().status).toBe(status);
      const batch = bus.events.slice(before);
      expect(
        batch.some(
          (event) => event.type === 'game-won' || event.type === 'game-over',
        ),
      ).toBe(false);
    }
  });

  it('I23-BOOT: continueGame keeps saved maxScore for an area with no spec topics', async () => {
    const { game } = await bootGame();
    const dto = makeStateDto({
      progress: [
        {
          worldId: 'world-stub',
          areaId: 'area-stub-2',
          visitedRooms: [],
          completedTopics: [],
          earnedScore: 0,
          maxScore: 7,
        },
      ],
    });

    game.continueGame(makeEnvelope(dto));

    expect(game.getViewData().areas[0]?.maxScore).toBe(7);
  });

  it('I23-BOOT: continueGame writes no storage key', async () => {
    const { game, storage } = await bootGame();

    game.continueGame(makeEnvelope(makeStateDto()));

    expect(storage.writes).toEqual([]);
    expect(storage.snapshot()).toEqual({});
  });
});
