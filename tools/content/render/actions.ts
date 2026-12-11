// Actions derivation for the quest renderer (quests.md §6, §8;
// quests-renderer plan §5.7). Every line comes from card rows on artefacts the
// step refs, or from a refed topic's prompt: no code-owned interaction table is
// ever consulted, so a producer that lives only in code shows no action line
// until it migrates to a card row.

import {
  asObjectArray,
  asText,
  isPutDestructive,
  stringList,
} from '../gates/common.ts';
import { conditionText, effectText, itemLabel } from './conditions.ts';
import {
  referenceMap,
  roomName,
  type IndexEntry,
  type RenderIndex,
} from './index.ts';
import { targetLabel, topicPrompt } from './artefacts/labels.ts';
import type { StepNode } from './modelTypes.ts';
import { targetedRowKey, type RowCredits } from './producers.ts';

interface DeclaredRow {
  readonly declaringId: string;
  readonly declaringSlot: 'items' | 'scenery';
  readonly key: string;
  readonly row: Record<string, unknown>;
}

// One entry's rows for a field, each tagged with the entry and slot that
// declare it so a label can resolve through the owning slot, and with the
// shared row key the credit map is keyed by.
function declaredRows(
  entry: IndexEntry | undefined,
  field: 'targetedUses' | 'targetedPuts',
  slot: 'items' | 'scenery',
): readonly DeclaredRow[] {
  if (entry === undefined) return [];
  const rows = asObjectArray(entry.data[field]);
  return rows.map((row, rowIndex) => ({
    declaringId: entry.id,
    declaringSlot: slot,
    key: targetedRowKey(slot, entry.id, field, rowIndex),
    row,
  }));
}

// `requires` is a bare flag list on the row, so each flag prints through the
// shared condition humaniser as the condition it stands for.
function requirementText(index: RenderIndex, value: unknown): string {
  const flags = stringList(value);
  return flags.length === 0
    ? ''
    : ` requires ${flags
        .map((flag) => conditionText(index, { kind: 'flag-set', flag }))
        .join(', ')}`;
}

function effectSummary(
  index: RenderIndex,
  row: Record<string, unknown>,
): string {
  const effects = asObjectArray(row['effects']);
  const marker = isPutDestructive(row, effects)
    ? 'destroys or transfers the put item'
    : '';
  // P §5.7 summarises a message as presence in Actions; §5.8 keeps the full
  // text for the artefact printers (effectText). Every other effect keeps the
  // shared humaniser's wording.
  const summary = effects
    .map((effect) =>
      asText(effect['kind']) === 'message'
        ? 'message'
        : effectText(index, effect),
    )
    .join('; ');
  const parts = [marker, summary].filter((part) => part.length > 0);
  return parts.length === 0 ? '' : `: ${parts.join(', ')}`;
}

function useLine(index: RenderIndex, declared: DeclaredRow): string {
  const { declaringId, row } = declared;
  const targetId = asText(row['targetId']);
  const roomId = asText(row['roomId']);
  return `USE ${itemLabel(index, declaringId)} ON ${targetLabel(index, targetId)} in ${roomName(index, roomId)} (${roomId})${requirementText(index, row['requires'])}${effectSummary(index, row)}`;
}

// targetedUses rows print only at their credited producing step (F1):
// the first refing step in the row room whose entry facts satisfy the
// row's `requires`. Credited rows sit in the step's effective room, so the
// effective-room-first ordering below only ever reorders within that room.
function useLines(
  step: StepNode,
  index: RenderIndex,
  credits: RowCredits,
): readonly string[] {
  const rows: DeclaredRow[] = [];
  const seen = new Set<string>();
  for (const id of step.refs.items) {
    if (seen.has(id)) continue;
    seen.add(id);
    const declared = declaredRows(index.items.get(id), 'targetedUses', 'items');
    rows.push(...declared.filter((row) => credits.get(row.key) === step.id));
  }
  const here = rows.filter(
    ({ row }) => asText(row['roomId']) === step.effectiveRoom,
  );
  const elsewhere = rows.filter(
    ({ row }) => asText(row['roomId']) !== step.effectiveRoom,
  );
  return [...here, ...elsewhere].map((declared) => useLine(index, declared));
}

// A put row can be declared on an item or a scenery entry (P §5.3, §5.6), so
// the declaring target resolves through its own slot: the item label is
// unchanged, and a scenery target uses the shared slot-aware label. The put
// item path never changes.
function putLine(index: RenderIndex, declared: DeclaredRow): string {
  const { declaringId, row } = declared;
  const itemId = asText(row['itemId']);
  const roomId = asText(row['roomId']);
  const putItem = itemId.length === 0 ? 'any item' : itemLabel(index, itemId);
  return `PUT ${putItem} INTO ${targetLabel(index, declaringId)} in ${roomName(index, roomId)} (${roomId})${effectSummary(index, row)}`;
}

// Rows declared on a refed target, printing only at their credited step
// (F1): a named row credits the first step refing its put item in the row
// room, a wildcard row the first step refing its target there.
function putTargetLines(
  step: StepNode,
  index: RenderIndex,
  credits: RowCredits,
): readonly string[] {
  const refedItems = new Set(step.refs.items);
  const refedScenery = new Set(step.refs.scenery);
  const targets: Array<{ slot: 'items' | 'scenery'; id: string }> = [
    ...[...refedItems].map((id) => ({ slot: 'items' as const, id })),
    ...[...refedScenery]
      .filter((id) => !refedItems.has(id))
      .map((id) => ({ slot: 'scenery' as const, id })),
  ];
  const lines: string[] = [];
  for (const { slot, id } of targets) {
    const entry = referenceMap(index, slot).get(id);
    for (const declared of declaredRows(entry, 'targetedPuts', slot)) {
      if (credits.get(declared.key) !== step.id) continue;
      lines.push(putLine(index, declared));
    }
  }
  return lines;
}

// Rows on an unrefed target that name a refed put item still count, at the
// step the credit map assigns them to (F1).
function putNamedLines(
  step: StepNode,
  index: RenderIndex,
  credits: RowCredits,
): readonly string[] {
  const refedItems = new Set(step.refs.items);
  const refedScenery = new Set(step.refs.scenery);
  const lines: string[] = [];
  const declaringTargets: ReadonlyArray<
    readonly ['items' | 'scenery', ReadonlyMap<string, IndexEntry>]
  > = [
    ['items', index.items],
    ['scenery', index.scenery],
  ];
  for (const [slot, entries] of declaringTargets) {
    for (const [declaringId, entry] of entries) {
      if (refedItems.has(declaringId) || refedScenery.has(declaringId))
        continue;
      for (const declared of declaredRows(entry, 'targetedPuts', slot)) {
        if (
          refedItems.has(asText(declared.row['itemId'])) &&
          credits.get(declared.key) === step.id
        ) {
          lines.push(putLine(index, declared));
        }
      }
    }
  }
  return lines;
}

function putLines(
  step: StepNode,
  index: RenderIndex,
  credits: RowCredits,
): readonly string[] {
  return [
    ...putTargetLines(step, index, credits),
    ...putNamedLines(step, index, credits),
  ];
}

// A refed topic prints as the menu choice the player sees: its prompt, in
// conversation order.
function topicLines(step: StepNode, index: RenderIndex): readonly string[] {
  const seen = new Set<string>();
  const lines: string[] = [];
  for (const id of step.refs.topics) {
    if (seen.has(id)) continue;
    seen.add(id);
    lines.push(topicPrompt(index.topics.get(id)?.data ?? {}, id));
  }
  return lines;
}

// The Actions block body, or nothing when the step has neither a targeted row
// nor a topic, in which case the caller omits the heading entirely (P §5.7).
export function actionLines(
  step: StepNode,
  index: RenderIndex,
  credits: RowCredits,
): readonly string[] {
  return [
    ...useLines(step, index, credits),
    ...putLines(step, index, credits),
    ...topicLines(step, index),
  ].map((line) => `- ${line}`);
}
