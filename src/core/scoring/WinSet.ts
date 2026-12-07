// The win set is every covered spec topic with recorded evidence, and only a
// quiz mapped to one of those topics with questions can withhold the win
// (application-and-ui.md §11). The session and puzzle item protection share
// these definitions so the win condition has one owner.
import type { ContentBundle } from '../../content/ContentBundle';
import type { Quiz } from '../combat/Quiz';
import type { SpecTopic } from './SpecTopic';

export function winSetTopics(bundle: ContentBundle): readonly SpecTopic[] {
  return bundle.areas.all
    .flatMap((area) => bundle.specTopics.getByAreaId(area.worldId, area.id))
    .filter(
      (topic) => topic.status === 'covered' && topic.evidence.trim() !== '',
    );
}

// A quiz gates the win only when it has questions and its topic is in the win
// set. A quiz mapped to any other topic is optional even with questions.
export function winGatingQuizzes(bundle: ContentBundle): readonly Quiz[] {
  const winSet = new Set(winSetTopics(bundle).map((topic) => topic.id));
  return bundle.quizzes.all.filter(
    (quiz) => quiz.questionIds.length > 0 && winSet.has(quiz.topicId),
  );
}
