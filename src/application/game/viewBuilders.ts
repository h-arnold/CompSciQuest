// View builders from application-and-ui.md §7.2 and architecture.md §5. They
// read state and the bundle only; the UI never builds or scores these views.
import type { ContentBundle } from '../../content/ContentBundle';
import type { GameState } from '../../core/GameState';
import type { World } from '../../core/World';
import type { GameEvent } from '../../core/events/GameEvent';
import type { HintSequence } from '../../core/hints/HintSequence';
import { buildRoomSummary } from '../../core/locations/index';
import {
  WARD_COMPLETE_LABEL,
  type AreaProgressView,
  type HintView,
  type QuizView,
  type SpecTopicView,
} from '../GameViewData';

export function initialBatch(
  state: GameState,
  bundle: ContentBundle,
  world: World,
): readonly GameEvent[] {
  const roomId = state.player.position.roomId;
  const room = bundle.rooms.getById(roomId);
  if (!room) {
    return [{ type: 'message', text: 'The adventure begins.' }];
  }
  return [
    {
      type: 'room-entered',
      room: buildRoomSummary({ roomId, state, bundle, world }),
    },
  ];
}

export function areaViews(
  state: GameState,
  bundle: ContentBundle,
): readonly AreaProgressView[] {
  return state.progress.map((entry) => {
    const world = bundle.worlds.getById(entry.worldId);
    const area = bundle.areas.all.find(
      (candidate) =>
        candidate.worldId === entry.worldId && candidate.id === entry.areaId,
    );
    const topics: SpecTopicView[] = [];
    for (const topicId of entry.completedTopics) {
      const topic = bundle.specTopics.getById(topicId);
      if (!topic) continue;
      topics.push({
        id: topic.id,
        title: topic.title,
        specReference: topic.specReference,
        status: topic.status,
        complete: true,
        // Display only: the non-assessed topic stays `in progress`.
        ...(state.flags['tutorial-complete'] === true &&
          topic.status === 'in progress' &&
          topic.maxScore === 0 && { label: WARD_COMPLETE_LABEL }),
      });
    }
    return {
      worldId: entry.worldId,
      areaId: entry.areaId,
      worldName: world?.name ?? entry.worldId,
      areaName: area?.name ?? entry.areaId,
      earnedScore: entry.earnedScore,
      maxScore: entry.maxScore,
      visitedRoomCount: Math.min(
        entry.visitedRooms.length,
        area?.roomIds.length ?? 0,
      ),
      roomCount: area?.roomIds.length ?? 0,
      topics,
    };
  });
}

export function quizView(
  state: GameState,
  bundle: ContentBundle,
): QuizView | undefined {
  const quizId = state.quiz.activeQuizId;
  if (quizId === undefined) return undefined;
  const questionId = state.quiz.questionIds[state.quiz.index];
  const question =
    questionId === undefined ? undefined : bundle.questions.getById(questionId);
  if (question === undefined) return undefined;
  const quiz = bundle.quizzes.getById(quizId);
  if (quiz === undefined) return undefined;
  const questionCount = state.quiz.questionIds.length;
  return {
    quizId,
    prompt: question.prompt,
    options: question.options,
    questionNumber: state.quiz.index + 1,
    questionCount,
    passMark: quiz.passMark,
    remainingWrong: Math.max(
      0,
      questionCount -
        quiz.passMark -
        (state.quiz.answers.length - state.quiz.correctCount),
    ),
  };
}

// A ladder stops appearing in the view once its own target puzzle is solved
// or its own target quiz is passed (application-and-ui.md §7.2). Other
// displayed ladders stay. This only filters HintView entries; persisted hint
// records and counters are never touched.
function isLadderComplete(
  state: GameState,
  bundle: ContentBundle,
  sequence: HintSequence,
): boolean {
  const puzzleSolved = sequence.targets.some(
    (targetId) =>
      bundle.puzzles.getById(targetId) !== undefined &&
      state.puzzles[targetId]?.phase === 'solved',
  );
  if (puzzleSolved) return true;

  // A quiz declares its ladder through hintSequenceId, or the ladder names the
  // quiz id itself. Only those quizzes' pass flags hide this ladder.
  const ownQuizIds = new Set(
    bundle.quizzes.all
      .filter((quiz) => quiz.hintSequenceId === sequence.id)
      .map((quiz) => quiz.id),
  );
  for (const targetId of sequence.targets) {
    if (bundle.quizzes.getById(targetId) !== undefined) {
      ownQuizIds.add(targetId);
    }
  }
  if (ownQuizIds.size > 0) {
    return [...ownQuizIds].some(
      (quizId) => state.flags[`quiz-passed:${quizId}`] === true,
    );
  }

  // Relay ladders target a spec topic instead of naming a quiz. That fallback
  // applies only where exactly one quiz and one ladder own the topic, so a
  // quiz for a shared topic cannot hide an unrelated ladder.
  return sequence.targets.some((targetId) => {
    const quizzes = bundle.quizzes.all.filter(
      (quiz) => quiz.topicId === targetId,
    );
    const ladders = bundle.hints.all.filter((ladder) =>
      ladder.targets.includes(targetId),
    );
    const quiz = quizzes[0];
    return (
      quizzes.length === 1 &&
      ladders.length === 1 &&
      quiz !== undefined &&
      state.flags[`quiz-passed:${quiz.id}`] === true
    );
  });
}

export function hintViews(
  state: GameState,
  bundle: ContentBundle,
): readonly HintView[] {
  const views: Array<HintView & { readonly shownTurn: number }> = [];
  for (const [hintId, record] of Object.entries(state.hints)) {
    const level = record.levelsShown.at(-1);
    if (level === undefined) continue;
    const sequence = bundle.hints.getById(hintId);
    if (sequence === undefined || isLadderComplete(state, bundle, sequence)) {
      continue;
    }
    const definition = sequence.levels.find((entry) => entry.level === level);
    if (definition === undefined) continue;
    views.push({
      hintId,
      level,
      text: definition.text,
      shownTurn: record.lastShownTurn ?? 0,
    });
  }
  views.sort((left, right) => left.shownTurn - right.shownTurn);
  return views.map(({ hintId, level, text }) => ({ hintId, level, text }));
}
