// Per-topic score budgets and the coverage index fields, split from
// validateContent.ts so each file owns one boot validation responsibility
// (application-and-ui.md §3.3 and §10; the 600-line cap in AGENTS.md).
import type { SpecTopic } from '../core/scoring/SpecTopic';
import type { ContentBundle } from './ContentBundle';

// SpecTopicCatalogue has no `all`, so topics are enumerated through the rooms
// and areas that index them, plus any IDs supplied by the injected coverage
// list, and deduplicated by canonical ID.
function specTopicsOf(
  bundle: ContentBundle,
  coverage?: readonly string[],
): readonly SpecTopic[] {
  const found: SpecTopic[] = [];
  const collect = (topics: readonly SpecTopic[]): void => {
    for (const topic of topics) {
      if (found.every((known) => known.id !== topic.id)) {
        found.push(topic);
      }
    }
  };
  for (const room of bundle.rooms.all) {
    collect(bundle.specTopics.getByRoomId(room.id));
  }
  for (const area of bundle.areas.all) {
    collect(bundle.specTopics.getByAreaId(area.worldId, area.id));
  }
  if (coverage !== undefined) {
    for (const id of coverage) {
      const topic = bundle.specTopics.getById(id);
      if (topic !== undefined) {
        collect([topic]);
      }
    }
  }
  return found;
}

function scoreValidityProblems(bundle: ContentBundle): readonly string[] {
  const problems: string[] = [];
  const checkScore = (kind: string, id: string, score: number): void => {
    if (!Number.isSafeInteger(score) || score < 0) {
      problems.push(
        `${kind} '${id}' declares an invalid score ${String(score)}`,
      );
    }
  };
  for (const room of bundle.rooms.all) {
    checkScore('Room', room.id, room.score);
  }
  for (const puzzle of bundle.puzzles.all) {
    checkScore('Puzzle', puzzle.id, puzzle.score);
  }
  for (const quiz of bundle.quizzes.all) {
    checkScore('Quiz', quiz.id, quiz.score);
  }
  return problems;
}

function budgetProblems(
  bundle: ContentBundle,
  topics: readonly SpecTopic[],
): readonly string[] {
  const problems: string[] = [];
  for (const topic of topics) {
    let total = 0;
    for (const roomId of topic.roomIds) {
      total += bundle.rooms.getById(roomId)?.score ?? 0;
    }
    for (const puzzle of bundle.puzzles.all) {
      if (puzzle.topicId === topic.id) {
        total += puzzle.score;
      }
    }
    for (const quiz of bundle.quizzes.all) {
      if (quiz.topicId === topic.id) {
        total += quiz.score;
      }
    }
    if (total > topic.maxScore) {
      problems.push(
        `Spec topic '${topic.id}' score total ${total} exceeds its maxScore ${topic.maxScore}`,
      );
    }
  }
  return problems;
}

function coverageProblems(
  topics: readonly SpecTopic[],
  coverage: readonly string[],
): readonly string[] {
  const problems: string[] = [];
  for (const topic of topics) {
    if (!coverage.includes(topic.id)) {
      problems.push(
        `Spec topic '${topic.id}' is absent from the coverage index`,
      );
    }
    if (topic.specReference.trim().length === 0) {
      problems.push(`Spec topic '${topic.id}' has no specReference`);
    }
    if (topic.evidence.trim().length === 0) {
      problems.push(`Spec topic '${topic.id}' has no evidence note`);
    }
  }
  return problems;
}

// Score validity, per-topic budgets and coverage fields, in the order
// application-and-ui.md §3.3 lists them.
export function scoreAndCoverageProblems(
  bundle: ContentBundle,
  coverage?: readonly string[],
): readonly string[] {
  const topics = specTopicsOf(bundle, coverage);
  // An omitted list falls back to the IDs this validator can enumerate, so the
  // coverage gate still checks references and evidence in the one-arg boot form.
  const coverageIds = coverage ?? topics.map((topic) => topic.id);
  return [
    ...scoreValidityProblems(bundle),
    ...budgetProblems(bundle, topics),
    ...coverageProblems(topics, coverageIds),
  ];
}
