// Entry-state block for the quest renderer (quests.md §8 item 1,
// quests-renderer plan §5.5): the condition atoms a step's refed artefacts
// gate on, each printed with the effectively earlier step and artefact that
// produces it, or marked unproduced. Split from facts.ts by responsibility to
// stay under the line cap; the fact vocabulary and the walk live there.

import { variantsOf } from '../../../src/content/ConditionalText.ts';
import type { VariantOwnerKind } from '../../../src/content/VariantTextValidation.ts';
import { asRecord, asText, stringList } from '../gates/common.ts';
import {
  actorOfState,
  atomKey,
  atomText,
  stepProducedAtoms,
  type Atom,
  type FactsWalk,
} from './facts.ts';
import { type IndexEntry, type RenderIndex } from './index.ts';
import type { StepNode } from './modelTypes.ts';
import { atomOfEffect, effectRecords, targetedRows } from './producers.ts';
import { coveredFields } from './variants.ts';

// --- Consumed atoms --------------------------------------------------------

export interface ConsumedAtom {
  readonly atom: Atom;
  // Topic isActive and refed-state atoms always print; puzzle-requirement,
  // lock-flag and variant atoms print only when an effectively earlier step
  // produces them.
  readonly alwaysShow: boolean;
}

export function atomOfCondition(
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
// Negated atoms (odd `not` depth) contribute nothing: the fact register
// holds positive atoms only, so a negated occurrence is never an entry
// requirement. The negation still prints at the condition site itself.
interface PendingCondition {
  readonly value: unknown;
  readonly isNegated: boolean;
}

// The children a composite node pushes onto the worklist, carrying any
// enclosing negation onto them. A leaf node pushes nothing.
function childrenOfComposite(
  record: Readonly<Record<string, unknown>>,
  isNegated: boolean,
): readonly PendingCondition[] {
  const kind = asText(record['kind']);
  if (kind === 'all' || kind === 'any') {
    const of = record['of'];
    return Array.isArray(of)
      ? of.map((child) => ({ value: child, isNegated }))
      : [];
  }
  return kind === 'not' ? [{ value: record['of'], isNegated: !isNegated }] : [];
}

// One leaf occurrence in a condition tree, with its negation parity: the
// parity-aware view the quest-content gate's genuine-site warnings read,
// while conditionAtoms() below keeps the positive-parity projection the
// renderer entry state consumes. One walk (childrenOfComposite) owns the
// tree traversal for both.
export interface ConditionOccurrence {
  readonly condition: unknown;
  readonly atom: Atom | undefined;
  readonly isNegated: boolean;
}

export function conditionOccurrences(
  value: unknown,
): readonly ConditionOccurrence[] {
  const occurrences: ConditionOccurrence[] = [];
  const pending: PendingCondition[] = [{ value, isNegated: false }];
  for (let cursor = 0; cursor < pending.length; cursor += 1) {
    const item = pending[cursor];
    const record = item === undefined ? undefined : asRecord(item.value);
    if (item === undefined || record === undefined) continue;
    const children = childrenOfComposite(record, item.isNegated);
    if (children.length > 0) {
      pending.push(...children);
      continue;
    }
    occurrences.push({
      condition: item.value,
      atom: atomOfCondition(record),
      isNegated: item.isNegated,
    });
  }
  return occurrences;
}

export function conditionAtoms(value: unknown): readonly Atom[] {
  return conditionOccurrences(value).flatMap((occurrence): readonly Atom[] =>
    occurrence.isNegated || occurrence.atom === undefined
      ? []
      : [occurrence.atom],
  );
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

export function puzzleRequirementAtoms(entry: IndexEntry): readonly Atom[] {
  const requirements = entry.data['requirements'];
  return Array.isArray(requirements)
    ? requirements.flatMap((requirement) => conditionAtoms(requirement))
    : [];
}

export interface ConsumedAtoms {
  readonly consumed: readonly ConsumedAtom[];
  // Consumed atoms the index cannot express without inventing an actor.
  readonly reachLimits: readonly string[];
}

// Lock flags a refed item consumes: `unlocked:<id>` for a locked item and
// `open:<id>` for a container. Both print only when an effectively earlier
// step produces them.
function lockConsumedAtoms(
  step: StepNode,
  index: RenderIndex,
): readonly ConsumedAtom[] {
  const consumed: ConsumedAtom[] = [];
  for (const id of step.refs.items) {
    const entry = index.items.get(id);
    if (entry === undefined) continue;
    if (stringList(entry.data['unlockedBy']).length > 0) {
      consumed.push({
        atom: { kind: 'flag', flag: `unlocked:${id}` },
        alwaysShow: false,
      });
    }
    if (asText(entry.data['fixture']) === 'container') {
      consumed.push({
        atom: { kind: 'flag', flag: `open:${id}` },
        alwaysShow: false,
      });
    }
  }
  return consumed;
}

export function consumedAtoms(
  step: StepNode,
  index: RenderIndex,
): ConsumedAtoms {
  const consumed: ConsumedAtom[] = [];
  const reachLimits: string[] = [];
  for (const id of step.refs.puzzles) {
    const entry = index.puzzles.get(id);
    if (entry === undefined) continue;
    const required = puzzleRequirementAtoms(entry);
    for (const atom of required) consumed.push({ atom, alwaysShow: false });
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
  consumed.push(...lockConsumedAtoms(step, index));
  const variantAtoms = variantConditionAtoms(step, index);
  for (const atom of variantAtoms) consumed.push({ atom, alwaysShow: false });
  return { consumed, reachLimits };
}

// A credited targeted row's `set-actor-state` effect is an exit-only outcome
// (the row producer set excludes it), so it suppresses the refed actor state
// as an entry requirement at its own step without entering the register.
function ownRowActorStateAtoms(
  step: StepNode,
  index: RenderIndex,
  walk: FactsWalk,
): readonly Atom[] {
  return targetedRows(index).flatMap((row): readonly Atom[] => {
    if (walk.rowCredits.get(row.key) !== step.id) return [];
    return effectRecords(row.row['effects']).flatMap(
      (effect): readonly Atom[] => {
        if (asText(effect['kind']) !== 'set-actor-state') return [];
        const atom = atomOfEffect(effect, 'set-actor-state');
        return atom !== undefined &&
          atom.kind === 'actor-state' &&
          atom.actorId.length > 0 &&
          atom.stateId.length > 0
          ? [atom]
          : [];
      },
    );
  });
}

export function entryStateLines(
  step: StepNode,
  index: RenderIndex,
  walk: FactsWalk,
): readonly string[] {
  const snapshot = walk.snapshots.get(step.id);
  if (snapshot === undefined) return [];
  const own = new Set(
    [
      ...stepProducedAtoms(step, index, walk.rowCredits),
      ...ownRowActorStateAtoms(step, index, walk),
    ].map((atom) => atomKey(atom)),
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
