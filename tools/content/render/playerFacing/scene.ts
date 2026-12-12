// One player-facing scene (quests.md §8 `Player-facing mode`, `What a
// player-facing render prints`). Blocks print in contract order: arriving-state
// clue, opening scene text, speech, commands, step change, puzzle messages and
// hint. Quizzes, hazards and exits are omitted by structure, never by keyword.

import { asNumber, asObjectArray, asText } from '../../gates/common.ts';
import {
  actorOfState,
  annotationFacts,
  type Atom,
  type FactsWalk,
} from '../facts.ts';
import type { RenderIndex } from '../index.ts';
import { blockLabel } from '../markdown.ts';
import type { StepNode } from '../modelTypes.ts';
import { effectRecords } from '../producers.ts';
import { resolveConditionedText, stepFinalAtoms } from '../roomProse.ts';
import { ITEM_FIELD_LABELS, coveredFields } from '../variants.ts';
import { commandLines } from './commands.ts';
import { messageTexts } from './effects.ts';
import { setStateIds, speechLines } from './speech.ts';
import {
  actorStateBlock,
  advanceRoomProse,
  arrivingClueLine,
  rawProseLines,
  resolvedTextLines,
  visibleName,
  type RoomTracker,
} from './text.ts';

function itemLines(
  step: StepNode,
  index: RenderIndex,
  atoms: ReadonlyMap<string, Atom>,
): readonly string[] {
  const lines: string[] = [];
  const seen = new Set<string>();
  for (const id of step.refs.items) {
    if (seen.has(id)) continue;
    seen.add(id);
    const entry = index.items.get(id);
    if (entry === undefined) continue;
    const name = visibleName(index, 'items', id);
    if (name !== undefined) lines.push('', blockLabel(name));
    for (const covered of coveredFields('item', entry.data)) {
      const label = ITEM_FIELD_LABELS[covered.field];
      const text = resolvedTextLines(index, covered.value, atoms);
      if (label === undefined || text.length === 0) continue;
      lines.push('', blockLabel(label), '', ...text);
    }
  }
  return lines;
}

function sceneryLines(
  step: StepNode,
  index: RenderIndex,
  atoms: ReadonlyMap<string, Atom>,
): readonly string[] {
  const lines: string[] = [];
  const seen = new Set<string>();
  for (const id of step.refs.scenery) {
    if (seen.has(id)) continue;
    seen.add(id);
    const entry = index.scenery.get(id);
    if (entry === undefined) continue;
    const name = visibleName(index, 'scenery', id);
    const text = resolvedTextLines(index, entry.data['description'], atoms);
    if (name === undefined && text.length === 0) continue;
    lines.push('');
    if (name !== undefined) lines.push(blockLabel(name));
    if (text.length > 0) lines.push('', ...text);
  }
  return lines;
}

// A state that belongs to the arriving state, with no credited command or
// printing topic in this step setting it, prints in the opening block.
function arrivingStateLines(
  step: StepNode,
  index: RenderIndex,
  walk: FactsWalk,
): readonly string[] {
  const setInStep = setStateIds(step, index, walk);
  const lines: string[] = [];
  const seen = new Set<string>();
  for (const stateId of step.refs.actorStates) {
    if (seen.has(stateId) || setInStep.has(stateId)) continue;
    seen.add(stateId);
    const block = actorStateBlock(
      index,
      actorOfState(index, stateId, step),
      stateId,
    );
    if (block.length > 0) lines.push('', ...block);
  }
  return lines;
}

// Only `message` effects print; requirements, scores, effects, topics and IDs
// stay out.
function puzzleMessageLines(
  step: StepNode,
  index: RenderIndex,
): readonly string[] {
  const lines: string[] = [];
  for (const id of step.refs.puzzles) {
    const entry = index.puzzles.get(id);
    if (entry === undefined) continue;
    const effects = effectRecords(entry.data['onSolve']);
    for (const text of messageTexts(effects)) {
      if (text.trim().length === 0) continue;
      lines.push('', ...rawProseLines(index, text));
    }
  }
  return lines;
}

// The bold label and level 1 text only: no later level, unlock condition,
// targets, cooldown or ID.
function hintLines(step: StepNode, index: RenderIndex): readonly string[] {
  const lines: string[] = [];
  for (const id of step.refs.hints) {
    const entry = index.hints.get(id);
    if (entry === undefined) continue;
    const levelOne = asObjectArray(entry.data['levels']).find(
      (level) => asNumber(level['level']) === 1,
    );
    const text = asText(levelOne?.['text']);
    if (text.trim().length === 0) continue;
    lines.push('', blockLabel('Hint'), '', ...rawProseLines(index, text));
  }
  return lines;
}

export function sceneLines(
  step: StepNode,
  index: RenderIndex,
  walk: FactsWalk,
): readonly string[] {
  const roomId = step.effectiveRoom;
  const atoms = annotationFacts(step, index, walk);
  const resolution = resolveConditionedText(
    index.rooms.get(roomId)?.data['description'],
    atoms,
  );
  const opening = rawProseLines(index, resolution.text);
  const tracker: RoomTracker = {
    atoms,
    text: resolution.text,
    printed: new Set(resolution.text.length > 0 ? [resolution.text] : []),
  };
  const lines: string[] = [arrivingClueLine(index, roomId, resolution)];
  if (opening.length > 0) lines.push('', ...opening);
  lines.push(
    ...itemLines(step, index, atoms),
    ...sceneryLines(step, index, atoms),
    ...arrivingStateLines(step, index, walk),
    ...speechLines(step, index, walk, tracker, atoms),
    ...commandLines(step, index, walk, tracker),
    ...advanceRoomProse(
      index,
      roomId,
      tracker,
      stepFinalAtoms(step, index, walk),
    ),
    ...puzzleMessageLines(step, index),
    ...hintLines(step, index),
  );
  return lines;
}
