// Producer extraction for the quest renderer fact trace (quests.md §6, §8;
// quests-renderer plan §5.5). Each producer artefact contributes only the
// effect kinds the plan's producer table lists, so the tracer never claims
// an artefact-effect fact the documented table does not. One derivation sits
// outside that table: a step refing a lock item (`unlockedBy`) with a
// declared key in the lock item's `initialRoom` traces `unlocked:<id>` (and
// `open:<id>` for a `container` fixture), sourced to the lock item. Split
// from facts.ts by responsibility to stay under the line cap; the register
// and the walk live there.

import {
  asObjectArray,
  asRecord,
  asText,
  isPutDestructive,
  stringList,
} from '../gates/common.ts';
import type { Atom } from './facts.ts';
import type { IndexEntry, RenderIndex } from './index.ts';
import type { StepNode } from './modelTypes.ts';

// The P §5.5 producer table: the effect kinds each producer artefact may
// contribute. A kind outside its producer's row is not traced.
type ProducerKind = 'puzzle' | 'quiz' | 'topic' | 'room' | 'node' | 'row';

const PRODUCER_EFFECTS: Readonly<Record<ProducerKind, ReadonlySet<string>>> = {
  puzzle: new Set([
    'set-flag',
    'grant-item',
    'complete-topic',
    'set-actor-state',
  ]),
  quiz: new Set(['set-flag', 'complete-topic', 'set-actor-state']),
  topic: new Set(['set-flag', 'set-actor-state', 'learn-topic']),
  room: new Set(['set-flag', 'grant-item', 'complete-topic']),
  node: new Set(['set-flag', 'learn-topic']),
  row: new Set(['set-flag', 'grant-item', 'remove-item']),
};

// One extracted fact and its source artefact. A removal retracts an atom the
// register already holds; an addition records a producer.
export interface FactChange {
  readonly atom: Atom;
  readonly sourceId: string;
  readonly isRemoval: boolean;
}

function added(atom: Atom, sourceId: string): FactChange {
  return { atom, sourceId, isRemoval: false };
}

function removed(atom: Atom, sourceId: string): FactChange {
  return { atom, sourceId, isRemoval: true };
}

export function effectRecords(
  value: unknown,
): readonly Record<string, unknown>[] {
  return Array.isArray(value)
    ? value.flatMap((effect) => {
        const record = asRecord(effect);
        return record === undefined ? [] : [record];
      })
    : [];
}

export function atomOfEffect(
  effect: Record<string, unknown>,
  kind: string,
): Atom | undefined {
  switch (kind) {
    case 'set-flag': {
      // A clear is still a flag atom: the register retracts it like a
      // removal, so the atom must survive extraction for the retraction.
      return { kind: 'flag', flag: asText(effect['flag']) };
    }
    case 'grant-item':
    case 'remove-item': {
      return { kind: 'has-item', itemId: asText(effect['itemId']) };
    }
    case 'complete-topic': {
      return { kind: 'topic-complete', topicId: asText(effect['topicId']) };
    }
    case 'learn-topic': {
      return {
        kind: 'npc-knows',
        actorId: asText(effect['actorId']),
        topicId: asText(effect['topicId']),
      };
    }
    case 'set-actor-state': {
      return {
        kind: 'actor-state',
        actorId: asText(effect['actorId']),
        stateId: asText(effect['stateId']),
      };
    }
    default: {
      return undefined;
    }
  }
}

function atomsOfEffects(
  value: unknown,
  producer: ProducerKind,
  sourceId: string,
): readonly FactChange[] {
  const allowed = PRODUCER_EFFECTS[producer];
  return effectRecords(value).flatMap((effect): readonly FactChange[] => {
    const kind = asText(effect['kind']);
    if (!allowed.has(kind)) return [];
    const atom = atomOfEffect(effect, kind);
    if (atom === undefined) return [];
    // The runtime writes `value` for `set-flag`, so `false` clears the flag.
    // Item facts stay conservative: only a traced `remove-item` retracts one.
    const isRemoval =
      kind === 'remove-item' ||
      (kind === 'set-flag' && effect['value'] === false);
    return [isRemoval ? removed(atom, sourceId) : added(atom, sourceId)];
  });
}

// One targeted row in the index, identified by its declaring entry, the
// field that carries it and its index within that field. The key is the one
// identity every attribution site shares, so facts, Actions and exit states
// credit the same row to the same step.
export type TargetedRowField =
  'targetedUses' | 'targetedPuts' | 'targetedTakes';

export interface TargetedRow {
  readonly key: string;
  readonly declaringId: string;
  readonly declaringSlot: 'items' | 'scenery';
  readonly field: TargetedRowField;
  readonly row: Record<string, unknown>;
}

export function targetedRowKey(
  slot: 'items' | 'scenery',
  declaringId: string,
  field: TargetedRowField,
  rowIndex: number,
): string {
  return `${slot}:${declaringId}:${field}:${rowIndex}`;
}

// Every targeted row declared anywhere in the index, in catalogue order:
// items first (uses before puts per item), then scenery puts.
export function targetedRows(index: RenderIndex): readonly TargetedRow[] {
  const rows: TargetedRow[] = [];
  const collect = (
    slot: 'items' | 'scenery',
    entries: ReadonlyMap<string, IndexEntry>,
    fields: readonly TargetedRowField[],
  ): void => {
    for (const [declaringId, entry] of entries) {
      for (const field of fields) {
        const declared = asObjectArray(entry.data[field]);
        for (const [rowIndex, row] of declared.entries()) {
          rows.push({
            key: targetedRowKey(slot, declaringId, field, rowIndex),
            declaringId,
            declaringSlot: slot,
            field,
            row,
          });
        }
      }
    }
  };
  collect('items', index.items, [
    'targetedUses',
    'targetedPuts',
    'targetedTakes',
  ]);
  collect('scenery', index.scenery, ['targetedPuts']);
  return rows;
}

// Whether a step may produce a row at all, before precedence or `requires`
// are judged (F1 single producing-step attribution): the step sits in the
// row room, and refs the artefact the row kind keys on. A use row keys on
// its carrying item, a named put on its put item, and a wildcard put on its
// declaring target.
export function isCandidateStep(row: TargetedRow, step: StepNode): boolean {
  if (asText(row.row['roomId']) !== step.effectiveRoom) return false;
  if (row.field === 'targetedUses' || row.field === 'targetedTakes') {
    return step.refs.items.includes(row.declaringId);
  }
  const putItemId = asText(row.row['itemId']);
  if (putItemId.length > 0) return step.refs.items.includes(putItemId);
  return row.declaringSlot === 'items'
    ? step.refs.items.includes(row.declaringId)
    : step.refs.scenery.includes(row.declaringId);
}

// One targeted row's changes, gated by the step's effective room (P §5.5,
// §5.7). A destructive put retracts the put item; a wildcard row names no item
// and so retracts nothing.
function rowChanges(
  row: Record<string, unknown>,
  roomId: string,
  sourceId: string,
  isPut: boolean,
): readonly FactChange[] {
  if (asText(row['roomId']) !== roomId) return [];
  const changes = atomsOfEffects(row['effects'], 'row', sourceId);
  if (!isPut) return changes;
  const effects = asObjectArray(row['effects']);
  if (!isPutDestructive(row, effects)) return changes;
  const putItemId = asText(row['itemId']);
  return putItemId.length === 0
    ? changes
    : [...changes, removed({ kind: 'has-item', itemId: putItemId }, sourceId)];
}

// The single producing step per targeted row, by row key (F1). The walk in
// facts.ts owns the decision; every site reads the same map, so a row
// produces its facts, its Actions line and its exit-state effects at
// exactly one step and nowhere else.
export type RowCredits = ReadonlyMap<string, string>;

// One fact-producing artefact a step refs, with its own changes. A room's
// entry effects stay all-or-nothing (roomEntryChanges) rather than becoming
// a source, and a lock item's unlock flags form a source of their own, so
// this list is ProducerKind without `room` plus `take` and `lock`.
export type FactSourceKind =
  'puzzle' | 'quiz' | 'topic' | 'node' | 'row' | 'take' | 'lock';

export interface FactSource {
  readonly kind: FactSourceKind;
  // The artefact ID, or the targeted row key for a row.
  readonly id: string;
  readonly changes: readonly FactChange[];
}

function rowSources(
  step: StepNode,
  index: RenderIndex,
  credits: RowCredits,
): readonly FactSource[] {
  return targetedRows(index).flatMap((row): readonly FactSource[] =>
    credits.get(row.key) === step.id
      ? [
          {
            kind: 'row',
            id: row.key,
            changes: rowChanges(
              row.row,
              step.effectiveRoom,
              row.declaringId,
              row.field === 'targetedPuts',
            ),
          },
        ]
      : [],
  );
}

function changesOfEntry(
  entry: IndexEntry | undefined,
  field: string,
  producer: ProducerKind,
  sourceId: string,
): readonly FactChange[] {
  return entry === undefined
    ? []
    : atomsOfEffects(entry.data[field], producer, sourceId);
}

// A topic card's own effect changes, whatever route reached the topic. The
// step fact walk and the player-facing topic block share this reading, so a
// refed topic and a topic reached only through a node trace the same changes.
export function topicChanges(
  topicId: string,
  index: RenderIndex,
): readonly FactChange[] {
  return changesOfEntry(index.topics.get(topicId), 'effects', 'topic', topicId);
}

// A step refing a lock item and at least one of its keys in the lock item's
// initial room unlocks the lock; a container lock also opens. The lock item
// is the recorded source, matching the flags the engine writes
// (`unlocked:<id>` and, for containers, `open:<id>`).
function lockSources(
  step: StepNode,
  index: RenderIndex,
): readonly FactSource[] {
  const sources: FactSource[] = [];
  for (const id of step.refs.items) {
    const entry = index.items.get(id);
    if (entry === undefined) continue;
    const keys = stringList(entry.data['unlockedBy']);
    if (
      keys.every((keyId) => !step.refs.items.includes(keyId)) ||
      asText(entry.data['initialRoom']) !== step.effectiveRoom
    ) {
      continue;
    }
    const changes: FactChange[] = [
      added({ kind: 'flag', flag: `unlocked:${id}` }, id),
    ];
    if (asText(entry.data['fixture']) === 'container') {
      changes.push(added({ kind: 'flag', flag: `open:${id}` }, id));
    }
    sources.push({ kind: 'lock', id, changes });
  }
  return sources;
}

// A plain take is one source per declared item, sourced to that item ID. It
// only ever adds: taking an already-held item is still a producer, and only a
// traced remove-item or destructive put retracts the atom (quests.md §6, §9).
function plainTakeSources(step: StepNode): readonly FactSource[] {
  return step.plainTakes.map((itemId) => ({
    kind: 'take',
    id: itemId,
    changes: [added({ kind: 'has-item', itemId }, itemId)],
  }));
}

// Every fact source a step contributes, in the documented producer order:
// puzzles, quizzes, topics, nodes, credited rows, plain takes, locks.
export function stepFactSources(
  step: StepNode,
  index: RenderIndex,
  credits: RowCredits,
): readonly FactSource[] {
  const puzzles = step.refs.puzzles.map((id): FactSource => ({
    kind: 'puzzle',
    id,
    changes: [
      added({ kind: 'puzzle-solved', puzzleId: id }, id),
      ...changesOfEntry(index.puzzles.get(id), 'onSolve', 'puzzle', id),
    ],
  }));
  const quizzes = step.refs.quizzes.map((id): FactSource => ({
    kind: 'quiz',
    id,
    changes: [
      added({ kind: 'quiz-passed', quizId: id }, id),
      ...changesOfEntry(index.quizzes.get(id), 'onPass', 'quiz', id),
    ],
  }));
  const topics = step.refs.topics.map((id): FactSource => ({
    kind: 'topic',
    id,
    changes: topicChanges(id, index),
  }));
  const nodes = step.refs.nodes.map((id): FactSource => ({
    kind: 'node',
    id,
    changes: changesOfEntry(index.nodes.get(id), 'onEnterEffects', 'node', id),
  }));
  return [
    ...puzzles,
    ...quizzes,
    ...topics,
    ...nodes,
    ...rowSources(step, index, credits),
    ...plainTakeSources(step),
    ...lockSources(step, index),
  ];
}

// The step's changes in one flat list: the same order stepFactSources()
// returns them in.
export function stepFactChanges(
  step: StepNode,
  index: RenderIndex,
  credits: RowCredits,
): readonly FactChange[] {
  return stepFactSources(step, index, credits).flatMap(
    (source) => source.changes,
  );
}

export function roomEntryChanges(
  index: RenderIndex,
  roomId: string,
): readonly FactChange[] {
  const entry = index.rooms.get(roomId);
  return entry === undefined
    ? []
    : atomsOfEffects(entry.data['entryEffects'], 'room', roomId);
}
