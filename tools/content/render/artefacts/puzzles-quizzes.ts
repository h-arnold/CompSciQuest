// Puzzle and quiz printers for the quest renderer (quests.md §8;
// quests-renderer plan §5.6). Requirements, effects and topic references go
// through the shared humaniser, and quiz questions come from the index's
// questionIds join so the printed order is the authored order.

import { asText, stringList } from '../../gates/common.ts';
import { conditionText, effectList, referenceLabel } from '../conditions.ts';
import { boldLabel, wrapProse } from '../markdown.ts';
import { specTopicName, type RenderIndex } from '../index.ts';
import { textOr } from './labels.ts';
import type { ArtefactRenderOptions } from './options.ts';

function topicLine(topicId: string, index: RenderIndex): readonly string[] {
  return topicId.length === 0
    ? []
    : [`Topic: ${specTopicName(index, topicId)} (${topicId})`];
}

function effectBlock(
  label: string,
  index: RenderIndex,
  value: unknown,
): readonly string[] {
  const effects = effectList(index, value);
  return effects.length === 0 ? [] : [`${label}: ${effects}`];
}

// --- Puzzles ---------------------------------------------------------------

export function puzzleLines(
  data: Readonly<Record<string, unknown>>,
  options: ArtefactRenderOptions,
): readonly string[] {
  const index = options.index;
  const requirements = Array.isArray(data['requirements'])
    ? data['requirements']
    : [];
  const dependsOn = stringList(data['dependsOn']);
  return [
    ...(requirements.length === 0
      ? []
      : [
          `Requirements: ${requirements
            .map((requirement) => conditionText(index, requirement))
            .join('; ')}`,
        ]),
    ...(dependsOn.length === 0
      ? []
      : [
          `Depends on: ${dependsOn
            .map((id) => referenceLabel(index, id))
            .join(', ')}`,
        ]),
    ...effectBlock('On solve', index, data['onSolve']),
    ...topicLine(asText(data['topicId']), index),
    `Score: ${String(data['score'] ?? 0)}`,
  ];
}

// --- Quizzes ---------------------------------------------------------------

function correctIndices(value: unknown): readonly number[] {
  return Array.isArray(value)
    ? value.filter((entry): entry is number => typeof entry === 'number')
    : [];
}

function questionLines(
  quizId: string,
  options: ArtefactRenderOptions,
): readonly string[] {
  const questions = options.index.quizzes.get(quizId)?.questions ?? [];
  return questions.flatMap((question) => {
    const choices = stringList(question.data['options']);
    const correct = correctIndices(question.data['correctOptionIds']);
    const explanation = asText(question.data['explanation']);
    return [
      boldLabel(textOr(question.data['prompt'], question.id), question.id),
      ...choices.map((choice, position) =>
        correct.includes(position) ? `- correct: ${choice}` : `- ${choice}`,
      ),
      ...(explanation.length === 0
        ? []
        : wrapProse(`Explanation: ${explanation}`)),
    ];
  });
}

export function quizLines(
  data: Readonly<Record<string, unknown>>,
  options: ArtefactRenderOptions,
): readonly string[] {
  const index = options.index;
  const id = asText(data['id']);
  const actorId = asText(data['actorId']);
  return [
    ...(actorId.length === 0
      ? []
      : [`Actor: ${referenceLabel(index, actorId)}`]),
    ...topicLine(asText(data['topicId']), index),
    `Pass mark: ${String(data['passMark'] ?? 0)}`,
    `Score: ${String(data['score'] ?? 0)}`,
    ...questionLines(id, options),
    ...effectBlock('On pass', index, data['onPass']),
    ...effectBlock('On fail', index, data['onFail']),
  ];
}
