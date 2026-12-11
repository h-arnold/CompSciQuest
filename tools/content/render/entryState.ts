// Entry-state block for the quest renderer (quests.md §8 item 1,
// quests-renderer plan §5.5): the condition atoms a step's refed artefacts
// gate on, each printed with the effectively earlier step and artefact that
// produces it, or marked unproduced. Split from facts.ts by responsibility to
// stay under the line cap; the fact vocabulary and the walk live there.

import { variantsOf } from '../../../src/content/ConditionalText.ts';
import type { VariantOwnerKind } from '../../../src/content/VariantTextValidation.ts';
import { asRecord, asText } from '../gates/common.ts';
import {
  actorOfState,
  atomKey,
  atomText,
  stepProducedAtoms,
  type Atom,
  type FactsWalk,
} from './facts.ts';
import { type IndexEntry, type RenderIndex } from './index.ts';
import type { StepNode } from './model.ts';
import { coveredFields } from './variants.ts';

// --- Consumed atoms --------------------------------------------------------

interface ConsumedAtom {
  readonly atom: Atom;
  // Requirement, isActive and refed-state atoms always print; variant atoms
  // print only when an effectively earlier step produces them.
  readonly alwaysShow: boolean;
}

function atomOfCondition(
  record: Readonly<Record<string, unknown>>,
): Atom | undefined {
  switch (asText(record['kind'])) {
    case 'flag-set': {
      return { kind: 'flag', flag: asText(record['flag']) };
    }
    case 'has-item': {
      return { kind: 'has-item', itemId: asText(record['itemId']) };
    }
    case 'topic-complete': {
      return { kind: 'topic-complete', topicId: asText(record['topicId']) };
    }
    case 'npc-knows': {
      return {
        kind: 'npc-knows',
        actorId: asText(record['actorId']),
        topicId: asText(record['topicId']),
      };
    }
    case 'actor-state': {
      return {
        kind: 'actor-state',
        actorId: asText(record['actorId']),
        stateId: asText(record['stateId']),
      };
    }
    case 'puzzle-solved': {
      return { kind: 'puzzle-solved', puzzleId: asText(record['puzzleId']) };
    }
    case 'quiz-passed': {
      return { kind: 'quiz-passed', quizId: asText(record['quizId']) };
    }
    case 'visited-room': {
      return { kind: 'visited-room', roomId: asText(record['roomId']) };
    }
    case 'in-room': {
      return { kind: 'in-room', roomId: asText(record['roomId']) };
    }
    default: {
      return undefined;
    }
  }
}

// Iterative over the condition tree so a nested `not`/`all` never recurses:
// a worklist preserves authored child order and is total over malformed input.
function conditionAtoms(value: unknown): readonly Atom[] {
  const atoms: Atom[] = [];
  const pending: unknown[] = [value];
  for (let cursor = 0; cursor < pending.length; cursor += 1) {
    const record = asRecord(pending[cursor]);
    if (record === undefined) continue;
    const kind = asText(record['kind']);
    if (kind === 'all' || kind === 'any') {
      const of = record['of'];
      if (Array.isArray(of)) pending.push(...of);
      continue;
    }
    if (kind === 'not') {
      pending.push(record['of']);
      continue;
    }
    const atom = atomOfCondition(record);
    if (atom !== undefined) atoms.push(atom);
  }
  return atoms;
}

function variantConditionAtoms(
  step: StepNode,
  index: RenderIndex,
): readonly Atom[] {
  const owners: (readonly [IndexEntry | undefined, VariantOwnerKind])[] = [
    [index.rooms.get(step.effectiveRoom), 'room'],
    ...step.refs.rooms.map((id) => [index.rooms.get(id), 'room'] as const),
    ...step.refs.items.map((id) => [index.items.get(id), 'item'] as const),
    ...step.refs.scenery.map(
      (id) => [index.scenery.get(id), 'scenery'] as const,
    ),
    ...step.refs.topics.map((id) => [index.topics.get(id), 'topic'] as const),
  ];
  const atoms: Atom[] = [];
  for (const [entry, ownerKind] of owners) {
    if (entry === undefined) continue;
    for (const covered of coveredFields(ownerKind, entry.data)) {
      for (const variant of variantsOf(covered.value)) {
        atoms.push(...conditionAtoms(variant.when));
      }
    }
  }
  return atoms;
}

function puzzleRequirementAtoms(entry: IndexEntry): readonly Atom[] {
  const requirements = entry.data['requirements'];
  return Array.isArray(requirements)
    ? requirements.flatMap((requirement) => conditionAtoms(requirement))
    : [];
}

interface ConsumedAtoms {
  readonly consumed: readonly ConsumedAtom[];
  // Consumed atoms the index cannot express without inventing an actor.
  readonly reachLimits: readonly string[];
}

function consumedAtoms(step: StepNode, index: RenderIndex): ConsumedAtoms {
  const consumed: ConsumedAtom[] = [];
  const reachLimits: string[] = [];
  for (const id of step.refs.puzzles) {
    const entry = index.puzzles.get(id);
    if (entry === undefined) continue;
    const required = puzzleRequirementAtoms(entry);
    for (const atom of required) consumed.push({ atom, alwaysShow: true });
  }
  for (const id of step.refs.topics) {
    const entry = index.topics.get(id);
    if (entry === undefined) continue;
    const active = conditionAtoms(entry.data['isActive']);
    for (const atom of active) consumed.push({ atom, alwaysShow: true });
  }
  for (const id of step.refs.quizzes) {
    consumed.push({
      atom: { kind: 'quiz-passed', quizId: id },
      alwaysShow: true,
    });
  }
  for (const id of step.refs.actorStates) {
    const actorId = actorOfState(index, id, step);
    if (actorId === undefined) {
      reachLimits.push(`actor state ${id} (owning actor unknown: reach limit)`);
      continue;
    }
    consumed.push({
      atom: { kind: 'actor-state', actorId, stateId: id },
      alwaysShow: true,
    });
  }
  const variantAtoms = variantConditionAtoms(step, index);
  for (const atom of variantAtoms) consumed.push({ atom, alwaysShow: false });
  return { consumed, reachLimits };
}

export function entryStateLines(
  step: StepNode,
  index: RenderIndex,
  walk: FactsWalk,
): readonly string[] {
  const snapshot = walk.snapshots.get(step.id);
  if (snapshot === undefined) return [];
  const own = new Set(
    stepProducedAtoms(step, index, walk.rowCredits).map((atom) =>
      atomKey(atom),
    ),
  );
  const { consumed, reachLimits } = consumedAtoms(step, index);
  const merged = new Map<string, ConsumedAtom>();
  for (const item of consumed) {
    const key = atomKey(item.atom);
    const existing = merged.get(key);
    merged.set(key, {
      atom: item.atom,
      alwaysShow: item.alwaysShow || existing?.alwaysShow === true,
    });
  }
  const lines: string[] = [];
  const unproduced: Atom[] = [];
  for (const [key, item] of merged) {
    const producers = snapshot.producers.get(key) ?? [];
    // The first producer is the effectively earlier one; later producers of
    // the same atom are not earlier than it.
    const first = producers[0];
    if (first === undefined) {
      if (item.alwaysShow && !own.has(key)) unproduced.push(item.atom);
      continue;
    }
    const referenceSuffix =
      first.sourceId.length === 0 ? '' : ` (${first.sourceId})`;
    lines.push(
      `- produced by ${first.stepId}${referenceSuffix}: ${atomText(index, item.atom)}`,
    );
  }
  for (const atom of unproduced) {
    lines.push(`- ${atomText(index, atom)} (no effectively earlier producer)`);
  }
  for (const limit of reachLimits) {
    lines.push(`- ${limit}`);
  }
  return lines;
}
