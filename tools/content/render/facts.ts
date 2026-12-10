// Effective precedence and traced facts for the quest renderer (quests.md §2,
// §6, §8, §9; quests-renderer plan §5.5). One walk stamps each step with a
// comparable position, accumulates the facts effectively earlier steps produce
// (chains inside a group start from the group entry and never from a sibling),
// and exposes the snapshots the entry-state block, the exit-state block and the
// variant annotation all read.

import { doesEntail } from '../../../src/core/rules/ConditionEntailment.ts';
import type { Condition } from '../../../src/core/rules/Condition';
import { asObjectArray, asRecord, asText } from '../gates/common.ts';
import { conditionText, effectText } from './conditions.ts';
import { type IndexEntry, type RenderIndex } from './index.ts';
import type { QuestNode, StepNode } from './model.ts';
import {
  effectRecords,
  roomEntryChanges,
  stepFactChanges,
  type FactChange,
} from './producers.ts';

// The fact vocabulary the trace can settle. Counter conditions, lives and
// consumed-item ambiguity are deliberately absent: they entail nothing.
export type Atom =
  | { readonly kind: 'flag'; readonly flag: string }
  | { readonly kind: 'has-item'; readonly itemId: string }
  | { readonly kind: 'topic-complete'; readonly topicId: string }
  | {
      readonly kind: 'npc-knows';
      readonly actorId: string;
      readonly topicId: string;
    }
  | { readonly kind: 'puzzle-solved'; readonly puzzleId: string }
  | { readonly kind: 'quiz-passed'; readonly quizId: string }
  | {
      readonly kind: 'actor-state';
      readonly actorId: string;
      readonly stateId: string;
    }
  | { readonly kind: 'visited-room'; readonly roomId: string }
  | { readonly kind: 'in-room'; readonly roomId: string };

export function atomKey(atom: Atom): string {
  switch (atom.kind) {
    case 'flag': {
      return `flag:${atom.flag}`;
    }
    case 'has-item': {
      return `has-item:${atom.itemId}`;
    }
    case 'topic-complete': {
      return `topic-complete:${atom.topicId}`;
    }
    case 'npc-knows': {
      return `npc-knows:${atom.actorId}\0${atom.topicId}`;
    }
    case 'puzzle-solved': {
      return `puzzle-solved:${atom.puzzleId}`;
    }
    case 'quiz-passed': {
      return `quiz-passed:${atom.quizId}`;
    }
    case 'actor-state': {
      return `actor-state:${atom.actorId}\0${atom.stateId}`;
    }
    case 'visited-room': {
      return `visited-room:${atom.roomId}`;
    }
    case 'in-room': {
      return `in-room:${atom.roomId}`;
    }
  }
}

export function atomCondition(atom: Atom): Condition {
  switch (atom.kind) {
    case 'flag': {
      return { kind: 'flag-set', flag: atom.flag };
    }
    case 'has-item': {
      return { kind: 'has-item', itemId: atom.itemId };
    }
    case 'topic-complete': {
      return { kind: 'topic-complete', topicId: atom.topicId };
    }
    case 'npc-knows': {
      return {
        kind: 'npc-knows',
        actorId: atom.actorId,
        topicId: atom.topicId,
      };
    }
    case 'puzzle-solved': {
      return { kind: 'puzzle-solved', puzzleId: atom.puzzleId };
    }
    case 'quiz-passed': {
      return { kind: 'quiz-passed', quizId: atom.quizId };
    }
    case 'actor-state': {
      return {
        kind: 'actor-state',
        actorId: atom.actorId,
        stateId: atom.stateId,
      };
    }
    case 'visited-room': {
      return { kind: 'visited-room', roomId: atom.roomId };
    }
    case 'in-room': {
      return { kind: 'in-room', roomId: atom.roomId };
    }
  }
}

export function atomText(index: RenderIndex, atom: Atom): string {
  return conditionText(index, atomCondition(atom));
}

// The annotation input is the same `all` shape the variant shadowing gate
// compares, so one reasoner serves both. An empty fact set proves nothing:
// isVariantSelected refuses to reason from it, because doesEntail would treat
// an always-false source as entailing every goal and annotate every variant.
export function factsCondition(atoms: Iterable<Atom>): Condition {
  const of = [...atoms].map((atom) => atomCondition(atom));
  if (of.length === 0) return { kind: 'all', of: [] };
  const only = of[0];
  return only !== undefined && of.length === 1 ? only : { kind: 'all', of };
}

export function isVariantSelected(
  atoms: ReadonlyMap<string, Atom>,
  when: Condition,
): boolean {
  return atoms.size === 0
    ? false
    : doesEntail(factsCondition(atoms.values()), when);
}

// --- Precedence ------------------------------------------------------------

export interface StepPosition {
  readonly entry: number;
  readonly chain: number;
  readonly step: number;
}

export interface OrderedStep {
  readonly step: StepNode;
  readonly position: StepPosition;
}

// A step effectively precedes another when it sits earlier in the same chain,
// or its entry completes first. Steps in different chains of one group never
// precede each other.
export function doesPrecede(left: StepPosition, right: StepPosition): boolean {
  if (left.entry !== right.entry) return left.entry < right.entry;
  if (left.chain !== right.chain) return false;
  return left.step < right.step;
}

function orderedSteps(quest: QuestNode): readonly OrderedStep[] {
  const ordered: OrderedStep[] = [];
  for (const [entryIndex, entry] of quest.entries.entries()) {
    if (entry.kind === 'step') {
      ordered.push({
        step: entry,
        position: { entry: entryIndex, chain: -1, step: 0 },
      });
      continue;
    }
    for (const [chainIndex, chain] of entry.chains.entries()) {
      for (const [stepIndex, step] of chain.steps.entries()) {
        ordered.push({
          step,
          position: { entry: entryIndex, chain: chainIndex, step: stepIndex },
        });
      }
    }
  }
  return ordered;
}

// --- Fact register ---------------------------------------------------------

// One attribution of a fact to the step and the artefact that produced it.
export interface FactProducer {
  readonly stepId: string;
  readonly sourceId: string;
}

interface FactRegister {
  readonly atoms: Map<string, Atom>;
  readonly producers: Map<string, FactProducer[]>;
}

export interface FactSnapshot {
  readonly atoms: ReadonlyMap<string, Atom>;
  readonly producers: ReadonlyMap<string, readonly FactProducer[]>;
}

export interface FactsWalk {
  readonly snapshots: ReadonlyMap<string, FactSnapshot>;
  readonly steps: ReadonlyMap<string, StepNode>;
  readonly ordered: readonly OrderedStep[];
}

function emptyRegister(): FactRegister {
  return { atoms: new Map(), producers: new Map() };
}

function cloneRegister(source: FactRegister): FactRegister {
  const producers = new Map<string, FactProducer[]>();
  for (const [key, list] of source.producers) producers.set(key, [...list]);
  return { atoms: new Map(source.atoms), producers };
}

function addAtom(
  register: FactRegister,
  atom: Atom,
  producer: FactProducer,
): void {
  const key = atomKey(atom);
  register.atoms.set(key, atom);
  const list = register.producers.get(key);
  if (list === undefined) {
    register.producers.set(key, [producer]);
  } else if (
    list.every(
      (entry) =>
        entry.stepId !== producer.stepId ||
        entry.sourceId !== producer.sourceId,
    )
  ) {
    list.push(producer);
  }
}

// A traced removal retracts the atom, so later steps no longer see it held.
function removeAtom(register: FactRegister, atom: Atom): void {
  const key = atomKey(atom);
  register.atoms.delete(key);
  register.producers.delete(key);
}

function mergeRegister(target: FactRegister, source: FactRegister): void {
  for (const [key, atom] of source.atoms) target.atoms.set(key, atom);
  for (const [key, list] of source.producers) {
    const existing = target.producers.get(key);
    if (existing === undefined) {
      target.producers.set(key, [...list]);
      continue;
    }
    for (const producer of list) {
      if (
        existing.every(
          (entry) =>
            entry.stepId !== producer.stepId ||
            entry.sourceId !== producer.sourceId,
        )
      ) {
        existing.push(producer);
      }
    }
  }
}

function snapshotOf(register: FactRegister): FactSnapshot {
  const producers = new Map<string, readonly FactProducer[]>();
  for (const [key, list] of register.producers) producers.set(key, [...list]);
  return { atoms: new Map(register.atoms), producers };
}

// The additions a step contributes, without the retractions the register
// applies during the walk.
export function stepProducedAtoms(
  step: StepNode,
  index: RenderIndex,
): readonly Atom[] {
  return stepFactChanges(step, index)
    .filter((change) => !change.isRemoval)
    .map((change) => change.atom);
}

// --- Walk ------------------------------------------------------------------

function applyStep(
  step: StepNode,
  register: FactRegister,
  index: RenderIndex,
  firstEntry: ReadonlyMap<string, string>,
): void {
  const apply = (change: FactChange): void => {
    if (change.isRemoval) {
      removeAtom(register, change.atom);
    } else {
      addAtom(register, change.atom, {
        stepId: step.id,
        sourceId: change.sourceId,
      });
    }
  };
  for (const change of stepFactChanges(step, index)) apply(change);
  // Entry effects fire on entry, so the step that first enters the room does
  // not see them; later steps in the room do.
  if (firstEntry.get(step.effectiveRoom) === step.id) {
    for (const change of roomEntryChanges(index, step.effectiveRoom)) {
      apply(change);
    }
  }
}

export function buildFactsWalk(
  quest: QuestNode,
  index: RenderIndex,
): FactsWalk {
  const ordered = orderedSteps(quest);
  const firstEntry = new Map<string, string>();
  for (const { step } of ordered) {
    if (!firstEntry.has(step.effectiveRoom)) {
      firstEntry.set(step.effectiveRoom, step.id);
    }
  }
  const snapshots = new Map<string, FactSnapshot>();
  const steps = new Map<string, StepNode>();
  let carried = emptyRegister();
  for (const entry of quest.entries) {
    if (entry.kind === 'step') {
      steps.set(entry.id, entry);
      snapshots.set(entry.id, snapshotOf(carried));
      applyStep(entry, carried, index, firstEntry);
      continue;
    }
    const groupBase = cloneRegister(carried);
    // Each chain starts from the group entry. After the group, a fact holds
    // if any chain ends holding it, so a retraction in one chain is preserved
    // only when every chain retracted it, matching the register's optimistic
    // union while never losing a traced removal.
    let afterGroup: FactRegister | undefined;
    for (const chain of entry.chains) {
      const chainRegister = cloneRegister(groupBase);
      for (const step of chain.steps) {
        steps.set(step.id, step);
        snapshots.set(step.id, snapshotOf(chainRegister));
        applyStep(step, chainRegister, index, firstEntry);
      }
      if (afterGroup === undefined) {
        afterGroup = cloneRegister(chainRegister);
      } else {
        mergeRegister(afterGroup, chainRegister);
      }
    }
    carried = afterGroup ?? groupBase;
  }
  return { snapshots, steps, ordered };
}

// --- Actor state ownership -------------------------------------------------

function catalogueEntries(index: RenderIndex): readonly IndexEntry[] {
  return [
    ...index.rooms.values(),
    ...index.items.values(),
    ...index.scenery.values(),
    ...index.actors.values(),
    ...index.actorStates.values(),
    ...index.topics.values(),
    ...index.nodes.values(),
    ...index.puzzles.values(),
    ...index.quizzes.values(),
    ...index.hazards.values(),
    ...index.hints.values(),
  ];
}

function collectStateOwners(value: unknown, owners: Map<string, string>): void {
  if (Array.isArray(value)) {
    for (const element of value) collectStateOwners(element, owners);
    return;
  }
  const record = asRecord(value);
  if (record === undefined) return;
  if (asText(record['kind']) === 'set-actor-state') {
    const actorId = asText(record['actorId']);
    const stateId = asText(record['stateId']);
    if (actorId.length > 0 && stateId.length > 0 && !owners.has(stateId)) {
      owners.set(stateId, actorId);
    }
  }
  for (const child of Object.values(record)) {
    collectStateOwners(child, owners);
  }
}

// ActorState carries no actorId, so an owner comes from an actor's
// initialStateId or from a set-actor-state effect that names both. When the
// index has neither, the caller records the reach limit instead of inventing
// an empty actor ID.
export function actorOfState(
  index: RenderIndex,
  stateId: string,
): string | undefined {
  for (const [actorId, entry] of index.actors) {
    if (asText(entry.data['initialStateId']) === stateId) return actorId;
  }
  const owners = new Map<string, string>();
  for (const entry of catalogueEntries(index)) {
    collectStateOwners(entry.data, owners);
  }
  return owners.get(stateId);
}

// --- Annotation facts ------------------------------------------------------

function addAtomTo(atoms: Map<string, Atom>, atom: Atom): void {
  atoms.set(atomKey(atom), atom);
}

function addVisitedRooms(
  atoms: Map<string, Atom>,
  walk: FactsWalk,
  step: StepNode,
  position: StepPosition,
): void {
  for (const other of walk.ordered) {
    if (!doesPrecede(other.position, position)) continue;
    const rooms = new Set([other.step.effectiveRoom, ...other.step.refs.rooms]);
    rooms.delete(step.effectiveRoom);
    for (const roomId of rooms) {
      addAtomTo(atoms, { kind: 'visited-room', roomId });
    }
  }
}

export function annotationFacts(
  step: StepNode,
  index: RenderIndex,
  walk: FactsWalk,
): ReadonlyMap<string, Atom> {
  const atoms = new Map<string, Atom>();
  const snapshot = walk.snapshots.get(step.id);
  if (snapshot !== undefined) {
    for (const [key, atom] of snapshot.atoms) atoms.set(key, atom);
  }
  addAtomTo(atoms, { kind: 'in-room', roomId: step.effectiveRoom });
  for (const stateId of step.refs.actorStates) {
    const actorId = actorOfState(index, stateId);
    // Reach limit: without an owning actor the condition cannot be entailed,
    // so the state stays unmarked rather than inventing an empty actor.
    if (actorId === undefined) continue;
    addAtomTo(atoms, { kind: 'actor-state', actorId, stateId });
  }
  const position = walk.ordered.find(
    (candidate) => candidate.step.id === step.id,
  )?.position;
  if (position !== undefined) addVisitedRooms(atoms, walk, step, position);
  return atoms;
}

// --- Exit state ------------------------------------------------------------

function targetedRowEffects(
  value: unknown,
  roomId: string,
): readonly unknown[] {
  const rows = asObjectArray(value);
  return rows
    .filter((row) => asText(row['roomId']) === roomId)
    .flatMap((row) => effectRecords(row['effects']));
}

function exitEffects(step: StepNode, index: RenderIndex): readonly unknown[] {
  const effects: unknown[] = [];
  for (const id of step.refs.puzzles) {
    const entry = index.puzzles.get(id);
    if (entry !== undefined)
      effects.push(...effectRecords(entry.data['onSolve']));
  }
  for (const id of step.refs.quizzes) {
    const entry = index.quizzes.get(id);
    if (entry === undefined) continue;
    effects.push(
      ...effectRecords(entry.data['onPass']),
      ...effectRecords(entry.data['onFail']),
    );
  }
  for (const id of step.refs.items) {
    const entry = index.items.get(id);
    if (entry === undefined) continue;
    effects.push(
      ...targetedRowEffects(entry.data['targetedUses'], step.effectiveRoom),
      ...targetedRowEffects(entry.data['targetedPuts'], step.effectiveRoom),
    );
  }
  for (const id of step.refs.scenery) {
    const entry = index.scenery.get(id);
    if (entry === undefined) continue;
    effects.push(
      ...targetedRowEffects(entry.data['targetedPuts'], step.effectiveRoom),
    );
  }
  return effects;
}

export function exitStateLines(
  step: StepNode,
  index: RenderIndex,
): readonly string[] {
  return exitEffects(step, index).map(
    (effect) => `- ${effectText(index, effect)}`,
  );
}
