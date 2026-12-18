// One player-facing scene (quests.md §8 `Player-facing mode`, `What a
// player-facing render prints`). Blocks print in contract order: the
// arriving-state clue, the room prose, room entry effects, exits, entry
// hazards, observations, speech with its embedded quizzes, fallback quizzes,
// commands with their item-use hazards, the step change, puzzle prose,
// remaining hazards and every hint level. Metadata is omitted by structure,
// never by keyword.

import { asNumber, asObjectArray, asText } from '../../gates/common.ts';
import { visibleName } from '../artefacts/labels.ts';
import {
  actorOfState,
  annotationFacts,
  type Atom,
  type FactsWalk,
} from '../facts.ts';
import type { RenderIndex } from '../index.ts';
import { blockLabel } from '../markdown.ts';
import type { StepNode } from '../modelTypes.ts';
import { resolveConditionedText, stepFinalAtoms } from '../roomProse.ts';
import { ITEM_FIELD_LABELS, coveredFields } from '../variants.ts';
import { commandLines } from './commands.ts';
import { playerEffectProse } from './effects.ts';
import { playerEntryEffectLines, playerExitLines } from './exits.ts';
import { playerHazardLines, type PlayerHazardPlan } from './hazards.ts';
import { playerFallbackQuizLines } from './quizzes.ts';
import { setStateIds, speechLines } from './speech.ts';
import {
  actorStateBlock,
  advanceRoomProse,
  arrivingClueLine,
  rawProseLines,
  resolvedTextLines,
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
    // The unlock nudge is plain authored prose, not a covered field: it prints
    // after every covered field, resolved and wrapped, and never falls back to
    // the item ID.
    const nudge = asText(entry.data['unlockNudge']);
    if (nudge.trim().length > 0) {
      lines.push(
        '',
        blockLabel('Unlock nudge'),
        '',
        ...rawProseLines(index, nudge),
      );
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

// Every puzzle `onSolve` message and state description, in effect order, after
// the command block and the step change. Requirements, scores and IDs never
// print.
function playerPuzzleLines(
  step: StepNode,
  index: RenderIndex,
): readonly string[] {
  const lines: string[] = [];
  for (const id of step.refs.puzzles) {
    const entry = index.puzzles.get(id);
    if (entry === undefined) continue;
    lines.push(...playerEffectProse(index, entry.data['onSolve']));
  }
  return lines;
}

// Every valid level with non-blank text, in authored order, under its numbered
// label. Unlock conditions, targets, cooldowns and IDs never print.
function playerHintLines(
  step: StepNode,
  index: RenderIndex,
): readonly string[] {
  const lines: string[] = [];
  for (const id of step.refs.hints) {
    const entry = index.hints.get(id);
    if (entry === undefined) continue;
    const levels = asObjectArray(entry.data['levels']);
    for (const level of levels) {
      const number = asNumber(level['level']);
      const text = asText(level['text']);
      if (!Number.isFinite(number) || text.trim().length === 0) continue;
      lines.push(
        '',
        blockLabel(`Hint ${String(number)}`),
        '',
        ...rawProseLines(index, text),
      );
    }
  }
  return lines;
}

export function sceneLines(
  step: StepNode,
  index: RenderIndex,
  walk: FactsWalk,
  plan: PlayerHazardPlan,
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
  const speech = speechLines(step, index, walk, tracker, atoms);
  const lines: string[] = [arrivingClueLine(index, roomId, resolution)];
  if (opening.length > 0) lines.push('', ...opening);
  lines.push(
    ...playerEntryEffectLines(step, index, walk),
    ...playerExitLines(step, index, atoms),
    ...playerHazardLines(index, plan.arrival.get(step.id)),
    ...itemLines(step, index, atoms),
    ...sceneryLines(step, index, atoms),
    ...arrivingStateLines(step, index, walk),
    ...speech.lines,
    ...playerFallbackQuizLines(step, index, speech.startedQuizzes),
    ...commandLines(
      step,
      index,
      walk,
      tracker,
      atoms,
      plan.itemUse.get(step.id) ?? [],
    ),
    ...advanceRoomProse(
      index,
      roomId,
      tracker,
      // The step-level block leaves out plain-take contributions; every other
      // source stays, and the dedupe compares the displayed filtered text
      // against what the scene already printed (quests.md §8, D1).
      stepFinalAtoms(step, index, walk, { omitSourceKinds: ['take'] }),
    ),
    ...playerPuzzleLines(step, index),
    ...playerHazardLines(index, plan.remaining.get(step.id)),
    ...playerHintLines(step, index),
  );
  return lines;
}
