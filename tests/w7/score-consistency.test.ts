import { afterEach, describe, expect, it } from 'vitest';
import { createGame } from '../../src/application/Game';
import { createSaveManager } from '../../src/application/SaveManager';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { GameEvent } from '../../src/core/events/GameEvent';
import type { GameState } from '../../src/core/GameState';
import {
  createScoreTracker,
  type ScoreTracker,
} from '../../src/core/scoring/ScoreTracker';
import { ScorePanel } from '../../src/ui/ScorePanel';
import {
  catalogueOf,
  FakeRandom,
  FixedClock,
  makeBundle,
  makeGameDependencies,
  makeRuntimeState,
  makeStateDto,
  makeTopic,
  MemoryStorage,
  SAVE_KEY,
  type TopicIndexEntry,
} from '../fixtures/persistence';
import { installFakeDocument, restoreDocument } from '../fixtures/ui';

const SCORED_ROOM = 'room-stub-start';
const SCORED_PUZZLE = 'puzzle-score-consistency';
const INITIAL_SCORE = 4;

function scoreBundle(): ContentBundle {
  const base = makeBundle();
  return {
    ...base,
    rooms: catalogueOf(
      base.rooms.all.map((room) =>
        room.id === SCORED_ROOM ? { ...room, score: 2 } : room,
      ),
    ),
    puzzles: catalogueOf([
      {
        id: SCORED_PUZZLE,
        requirements: [],
        onSolve: [],
        topicId: 'topic-1',
        score: 3,
        dependsOn: [],
      },
    ]),
    hazards: catalogueOf([
      {
        id: 'hazard-score-consistency-end',
        trigger: { kind: 'on-verb', verb: 'look' },
        when: { kind: 'all', of: [] },
        effects: [{ kind: 'change-lives', delta: -1, reason: 'test hazard' }],
        once: true,
      },
    ]),
  };
}

function scoreState(): GameState {
  return makeRuntimeState(
    makeStateDto({
      player: {
        position: {
          worldId: 'world-stub',
          areaId: 'area-stub',
          roomId: SCORED_ROOM,
        },
        inventory: [],
        lives: 1,
      },
      progress: [
        {
          worldId: 'world-stub',
          areaId: 'area-stub',
          visitedRooms: [],
          completedTopics: [],
          earnedScore: INITIAL_SCORE,
          maxScore: 10,
        },
      ],
    }),
  );
}

function roomEntered(bundle: ContentBundle): GameEvent {
  const room = bundle.rooms.getById(SCORED_ROOM);
  if (room === undefined)
    throw new Error(`Missing scored room ${SCORED_ROOM}.`);
  return {
    type: 'room-entered',
    room: {
      id: room.id,
      title: room.title,
      // CT-ROOM type flip: a summary carries resolved text; this helper only
      // needs the room identity, so a block contributes its default text.
      description:
        typeof room.description === 'string'
          ? room.description
          : room.description.default,
      locations: [],
    },
  };
}

function awardFixture(hasMultipleAwards: boolean): {
  readonly bundle: ContentBundle;
  readonly state: GameState;
  readonly tracker: ScoreTracker;
  readonly observed: readonly GameEvent[];
  readonly expectedTotal: number;
} {
  const bundle = scoreBundle();
  const state = scoreState();
  const tracker = createScoreTracker(state, { bundle });
  const events: GameEvent[] = [roomEntered(bundle)];
  if (hasMultipleAwards) {
    events.push({ type: 'puzzle-solved', puzzleId: SCORED_PUZZLE });
  }
  const observed = tracker.observe(events);
  return {
    bundle,
    state,
    tracker,
    observed,
    expectedTotal: hasMultipleAwards ? 9 : 6,
  };
}

function progressTotal(state: GameState): number {
  return state.progress.reduce((total, entry) => total + entry.earnedScore, 0);
}

const QUIZ_ID = 'quiz-score-gate';
const QUIZ_SCORE = 5;
const QUIZ_TOPIC_ID = 'topic-quiz-gate';
const ROOM_SCORE = 2;

function p03Bundle(
  topics: readonly TopicIndexEntry[],
  quizTopicId: string = QUIZ_TOPIC_ID,
): ContentBundle {
  const base = makeBundle({ topics });
  return {
    ...base,
    rooms: catalogueOf(
      base.rooms.all.map((room) =>
        room.id === SCORED_ROOM ? { ...room, score: ROOM_SCORE } : room,
      ),
    ),
    quizzes: catalogueOf([
      {
        id: QUIZ_ID,
        actorId: 'npc-1',
        topicId: quizTopicId,
        score: QUIZ_SCORE,
        questionIds: [],
        passMark: 1,
        onPass: [],
        onFail: [],
      },
    ]),
  };
}

function scoreChangedOf(events: readonly GameEvent[]): readonly GameEvent[] {
  return events.filter((event) => event.type === 'score-changed');
}

// The tracker snapshots flags at creation, so setting the pass flag after
// creation and before observe models the production false-to-true transition
// (set-flag applies before ScoreTracker observes).
function observeFirstQuizPass(bundle: ContentBundle): {
  readonly state: GameState;
  readonly tracker: ScoreTracker;
  readonly observed: readonly GameEvent[];
  readonly progressBefore: string;
} {
  const state = scoreState();
  const tracker = createScoreTracker(state, { bundle });
  const progressBefore = JSON.stringify(state.progress);
  Object.assign(state.flags, { [`quiz-passed:${QUIZ_ID}`]: true });
  const observed = tracker.observe([
    {
      type: 'quiz-ended',
      quizId: QUIZ_ID,
      passed: true,
      reason: 'gate test pass',
    },
  ]);
  return { state, tracker, observed, progressBefore };
}

function observeFirstRoomEntry(bundle: ContentBundle): {
  readonly state: GameState;
  readonly tracker: ScoreTracker;
  readonly observed: readonly GameEvent[];
} {
  const state = scoreState();
  const tracker = createScoreTracker(state, { bundle });
  const observed = tracker.observe([roomEntered(bundle)]);
  return { state, tracker, observed };
}

afterEach(() => {
  restoreDocument();
});

describe('W7R-SCORE-01 real ScoreTracker totals', () => {
  it.each([
    { label: 'one real award', hasMultipleAwards: false },
    { label: 'multiple real awards', hasMultipleAwards: true },
  ] as const)(
    'W7R-SCORE-01: $label keep runtime, tracker, progress and announced totals equal',
    ({ hasMultipleAwards }) => {
      const { state, tracker, observed, expectedTotal } =
        awardFixture(hasMultipleAwards);

      expect({
        stateScore: state.score,
        trackerTotal: tracker.getTotal(),
        progressTotal: progressTotal(state),
        announcedTotals: observed
          .filter((event) => event.type === 'score-changed')
          .map((event) => event.total),
      }).toEqual({
        stateScore: expectedTotal,
        trackerTotal: expectedTotal,
        progressTotal: expectedTotal,
        announcedTotals: expectedTotal === 6 ? [6] : [9, 9],
      });
    },
  );

  it('W7R-SCORE-01: view data, ScorePanel and game-over use the same post-batch total', () => {
    installFakeDocument();
    const { bundle, state, tracker, observed, expectedTotal } =
      awardFixture(true);
    const game = createGame(
      makeGameDependencies({
        bundle,
        initialState: state,
        random: new FakeRandom(),
      }),
    );

    const batch = game.submit('look');
    const panel = new ScorePanel(game);
    panel.refresh();
    const gameOver = batch.find((event) => event.type === 'game-over');

    expect({
      stateScore: state.score,
      trackerTotal: tracker.getTotal(),
      progressTotal: progressTotal(state),
      announcedTotals: observed
        .filter((event) => event.type === 'score-changed')
        .map((event) => event.total),
      viewScore: game.getViewData().score,
      panelHeadline: panel.element.textContent.split('Lives:', 1)[0],
      finalScore: gameOver?.finalScore,
    }).toEqual({
      stateScore: expectedTotal,
      trackerTotal: expectedTotal,
      progressTotal: expectedTotal,
      announcedTotals: [9, 9],
      viewScore: expectedTotal,
      panelHeadline: `Total score: ${expectedTotal}`,
      finalScore: expectedTotal,
    });
  });

  it.each([
    {
      label: 'a no-score batch',
      events: [{ type: 'message', text: 'No award.' }] as readonly GameEvent[],
      announcedTotals: [] as readonly number[],
    },
    {
      label: 'a zero-score batch',
      events: [
        {
          type: 'score-changed',
          delta: 0,
          total: 999,
          reason: 'zero award',
        },
      ] as readonly GameEvent[],
      announcedTotals: [INITIAL_SCORE],
    },
  ])(
    'W7R-SCORE-01: $label leaves every total and earned progress unchanged',
    ({ events, announcedTotals }) => {
      const bundle = scoreBundle();
      const state = scoreState();
      const tracker = createScoreTracker(state, { bundle });
      const before = JSON.stringify(state.progress);

      const observed = tracker.observe(events);

      expect(state.score).toBe(INITIAL_SCORE);
      expect(tracker.getTotal()).toBe(INITIAL_SCORE);
      expect(progressTotal(state)).toBe(INITIAL_SCORE);
      expect(JSON.stringify(state.progress)).toBe(before);
      expect(
        observed
          .filter((event) => event.type === 'score-changed')
          .map((event) => event.total),
      ).toEqual(announcedTotals);
    },
  );

  it('W7R-SCORE-01: save and restore derive the runtime score without persisting score', () => {
    const { bundle, state, expectedTotal } = awardFixture(true);
    const storage = new MemoryStorage();
    const saveManager = createSaveManager({
      bundle,
      storage,
      clock: new FixedClock(),
    });

    saveManager.save(state);
    const raw = storage.read(SAVE_KEY);
    expect(raw).not.toBeNull();
    const persisted: unknown = JSON.parse(String(raw));
    expect(persisted).not.toHaveProperty('state.score');
    const loaded = saveManager.load();
    expect(loaded.ok).toBe(true);
    if (!loaded.ok) throw new Error('The scored save did not validate.');
    expect(loaded.dto.state).not.toHaveProperty('score');

    const restored = saveManager.restore(loaded.dto);

    expect(restored.score).toBe(expectedTotal);
    expect(createScoreTracker(restored, { bundle }).getTotal()).toBe(
      expectedTotal,
    );
  });
});

describe('P-03 quiz and room covered-evidence gate', () => {
  it('P-03: a first quiz pass on a covered topic with evidence awards the quiz score once', () => {
    const bundle = p03Bundle([makeTopic({ id: QUIZ_TOPIC_ID })]);

    const { state, tracker, observed } = observeFirstQuizPass(bundle);

    expect(scoreChangedOf(observed)).toEqual([
      {
        type: 'score-changed',
        delta: QUIZ_SCORE,
        total: INITIAL_SCORE + QUIZ_SCORE,
        reason: `quiz:${QUIZ_ID}`,
      },
    ]);
    expect(state.progress[0]?.earnedScore).toBe(INITIAL_SCORE + QUIZ_SCORE);
    expect(tracker.getTotal()).toBe(INITIAL_SCORE + QUIZ_SCORE);
    expect(state.flags[`quiz-passed:${QUIZ_ID}`]).toBe(true);
  });

  it('P-03: a first quiz pass on a covered topic with empty evidence awards nothing and leaves earnedScore unchanged', () => {
    const bundle = p03Bundle([
      makeTopic({ id: QUIZ_TOPIC_ID, status: 'covered', evidence: '' }),
    ]);

    const { state, tracker, observed, progressBefore } =
      observeFirstQuizPass(bundle);

    expect(scoreChangedOf(observed)).toEqual([]);
    expect(JSON.stringify(state.progress)).toBe(progressBefore);
    expect(state.progress[0]?.earnedScore).toBe(INITIAL_SCORE);
    expect(tracker.getTotal()).toBe(INITIAL_SCORE);

    const replayed = tracker.observe([
      {
        type: 'quiz-ended',
        quizId: QUIZ_ID,
        passed: true,
        reason: 'gate test pass',
      },
    ]);
    expect(scoreChangedOf(replayed)).toEqual([]);
    expect(JSON.stringify(state.progress)).toBe(progressBefore);
  });

  it('P-03: a first quiz pass on a not-covered topic awards nothing and leaves earnedScore unchanged', () => {
    const bundle = p03Bundle([
      makeTopic({
        id: QUIZ_TOPIC_ID,
        status: 'in progress',
        evidence: 'stub evidence',
      }),
    ]);

    const { state, tracker, observed, progressBefore } =
      observeFirstQuizPass(bundle);

    expect(scoreChangedOf(observed)).toEqual([]);
    expect(JSON.stringify(state.progress)).toBe(progressBefore);
    expect(state.progress[0]?.earnedScore).toBe(INITIAL_SCORE);
    expect(tracker.getTotal()).toBe(INITIAL_SCORE);
  });

  it('P-03: a first quiz pass whose topic is absent from the catalogue awards nothing and leaves earnedScore unchanged', () => {
    const bundle = p03Bundle(
      [makeTopic({ id: 'topic-other' })],
      'topic-absent',
    );

    const { state, tracker, observed, progressBefore } =
      observeFirstQuizPass(bundle);

    expect(scoreChangedOf(observed)).toEqual([]);
    expect(JSON.stringify(state.progress)).toBe(progressBefore);
    expect(state.progress[0]?.earnedScore).toBe(INITIAL_SCORE);
    expect(tracker.getTotal()).toBe(INITIAL_SCORE);
  });

  it('P-03: a first quiz pass for a quiz absent from the bundle awards nothing and leaves earnedScore unchanged', () => {
    const bundle: ContentBundle = {
      ...p03Bundle([makeTopic({ id: QUIZ_TOPIC_ID })]),
      quizzes: catalogueOf([]),
    };

    const { state, tracker, observed, progressBefore } =
      observeFirstQuizPass(bundle);

    expect(scoreChangedOf(observed)).toEqual([]);
    expect(JSON.stringify(state.progress)).toBe(progressBefore);
    expect(state.progress[0]?.earnedScore).toBe(INITIAL_SCORE);
    expect(tracker.getTotal()).toBe(INITIAL_SCORE);
  });

  it('P-03: a retry quiz pass on a covered topic with evidence still awards nothing', () => {
    const bundle = p03Bundle([makeTopic({ id: QUIZ_TOPIC_ID })]);
    const state = scoreState();
    Object.assign(state.flags, { [`quiz-passed:${QUIZ_ID}`]: true });
    const tracker = createScoreTracker(state, { bundle });
    const progressBefore = JSON.stringify(state.progress);

    const observed = tracker.observe([
      {
        type: 'quiz-ended',
        quizId: QUIZ_ID,
        passed: true,
        reason: 'gate test pass',
      },
    ]);

    expect(scoreChangedOf(observed)).toEqual([]);
    expect(JSON.stringify(state.progress)).toBe(progressBefore);
    expect(state.progress[0]?.earnedScore).toBe(INITIAL_SCORE);
    expect(tracker.getTotal()).toBe(INITIAL_SCORE);
  });

  it('P-03: a first room entry awards when a mapped topic is covered with evidence', () => {
    const bundle = p03Bundle([
      makeTopic({
        id: 'topic-room-covered',
        status: 'covered',
        evidence: 'stub evidence',
        roomIds: [SCORED_ROOM],
      }),
    ]);

    const { state, tracker, observed } = observeFirstRoomEntry(bundle);

    expect(scoreChangedOf(observed)).toEqual([
      {
        type: 'score-changed',
        delta: ROOM_SCORE,
        total: INITIAL_SCORE + ROOM_SCORE,
        reason: `room:${SCORED_ROOM}`,
      },
    ]);
    expect(state.progress[0]?.earnedScore).toBe(INITIAL_SCORE + ROOM_SCORE);
    expect(state.progress[0]?.visitedRooms).toEqual([SCORED_ROOM]);
    expect(tracker.getTotal()).toBe(INITIAL_SCORE + ROOM_SCORE);
  });

  it('P-03: a first room entry awards when at least one mapped topic is covered with evidence', () => {
    const bundle = p03Bundle([
      makeTopic({
        id: 'topic-room-uncovered',
        status: 'in progress',
        evidence: 'stub evidence',
        roomIds: [SCORED_ROOM],
      }),
      makeTopic({
        id: 'topic-room-unevidenced',
        status: 'covered',
        evidence: '',
        roomIds: [SCORED_ROOM],
      }),
      makeTopic({
        id: 'topic-room-covered',
        status: 'covered',
        evidence: 'stub evidence',
        roomIds: [SCORED_ROOM],
      }),
    ]);

    const { state, tracker, observed } = observeFirstRoomEntry(bundle);

    expect(scoreChangedOf(observed)).toEqual([
      {
        type: 'score-changed',
        delta: ROOM_SCORE,
        total: INITIAL_SCORE + ROOM_SCORE,
        reason: `room:${SCORED_ROOM}`,
      },
    ]);
    expect(state.progress[0]?.earnedScore).toBe(INITIAL_SCORE + ROOM_SCORE);
    expect(state.progress[0]?.visitedRooms).toEqual([SCORED_ROOM]);
    expect(tracker.getTotal()).toBe(INITIAL_SCORE + ROOM_SCORE);
  });

  it('P-03: a first room entry with only uncovered or unevidenced mapped topics awards nothing, emits no score-changed and still records the visit', () => {
    const bundle = p03Bundle([
      makeTopic({
        id: 'topic-room-uncovered',
        status: 'in progress',
        evidence: 'stub evidence',
        roomIds: [SCORED_ROOM],
      }),
      makeTopic({
        id: 'topic-room-unevidenced',
        status: 'covered',
        evidence: '',
        roomIds: [SCORED_ROOM],
      }),
    ]);

    const { state, tracker, observed } = observeFirstRoomEntry(bundle);

    expect(scoreChangedOf(observed)).toEqual([]);
    expect(state.progress[0]?.earnedScore).toBe(INITIAL_SCORE);
    expect(tracker.getTotal()).toBe(INITIAL_SCORE);
    expect(state.progress[0]?.visitedRooms).toEqual([SCORED_ROOM]);

    const repeated = tracker.observe([roomEntered(bundle)]);
    expect(scoreChangedOf(repeated)).toEqual([]);
    expect(state.progress[0]?.earnedScore).toBe(INITIAL_SCORE);
    expect(state.progress[0]?.visitedRooms).toEqual([SCORED_ROOM]);
  });

  it('P-03: a first room entry with no mapped topics awards nothing, emits no score-changed and still records the visit', () => {
    const bundle = p03Bundle([
      makeTopic({
        id: 'topic-elsewhere',
        status: 'covered',
        evidence: 'stub evidence',
        roomIds: ['room-elsewhere'],
      }),
    ]);

    const { state, tracker, observed } = observeFirstRoomEntry(bundle);

    expect(scoreChangedOf(observed)).toEqual([]);
    expect(state.progress[0]?.earnedScore).toBe(INITIAL_SCORE);
    expect(tracker.getTotal()).toBe(INITIAL_SCORE);
    expect(state.progress[0]?.visitedRooms).toEqual([SCORED_ROOM]);
  });
});
