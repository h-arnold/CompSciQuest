// View builders from application-and-ui.md §7.2 and architecture.md §5. They
// read state and the bundle only; the UI never builds or scores these views.
import type { ContentBundle } from '../../content/ContentBundle';
import type { GameState } from '../../core/GameState';
import type { GameEvent, RoomSummary } from '../../core/events/GameEvent';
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
): readonly GameEvent[] {
  const roomId = state.player.position.roomId;
  const room = bundle.rooms.getById(roomId);
  if (!room) {
    return [{ type: 'message', text: 'The adventure begins.' }];
  }
  const summary: RoomSummary = {
    id: room.id,
    title: room.title,
    description: room.description,
    exits: room.exits.map((exit) => exit.direction),
  };
  return [{ type: 'room-entered', room: summary }];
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

export function hintViews(
  state: GameState,
  bundle: ContentBundle,
): readonly HintView[] {
  const views: Array<HintView & { readonly shownTurn: number }> = [];
  for (const [hintId, record] of Object.entries(state.hints)) {
    const level = record.levelsShown.at(-1);
    if (level === undefined) continue;
    const definition = bundle.hints
      .getById(hintId)
      ?.levels.find((entry) => entry.level === level);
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
