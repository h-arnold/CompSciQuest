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
  type ReferenceSlot,
  type RenderIndex,
} from './index.ts';
import { slotLabel, topicPrompt } from './artefacts/labels.ts';
import type { StepNode } from './model.ts';

interface DeclaredRow {
  readonly declaringId: string;
  readonly declaringSlot: ReferenceSlot;
  readonly row: Record<string, unknown>;
}

// One entry's rows for a field, each tagged with the entry and slot that
// declare it so a label can resolve through the owning slot.
function declaredRows(
  entry: IndexEntry | undefined,
  field: string,
  slot: ReferenceSlot,
): readonly DeclaredRow[] {
  if (entry === undefined) return [];
  const rows = asObjectArray(entry.data[field]);
  return rows.map((row) => ({
    declaringId: entry.id,
    declaringSlot: slot,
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
  return `USE ${itemLabel(index, declaringId)} ON ${itemLabel(index, targetId)} in ${roomName(index, roomId)} (${roomId})${requirementText(index, row['requires'])}${effectSummary(index, row)}`;
}

// targetedUses rows print for refed items, effective-room rows first and then
// the other rooms, declaration order within each group (P §5.7).
function useLines(step: StepNode, index: RenderIndex): readonly string[] {
  const rows: DeclaredRow[] = [];
  const seen = new Set<string>();
  for (const id of step.refs.items) {
    if (seen.has(id)) continue;
    seen.add(id);
    const declared = declaredRows(index.items.get(id), 'targetedUses', 'items');
    rows.push(...declared);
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
function targetLabel(index: RenderIndex, declared: DeclaredRow): string {
  const { declaringId, declaringSlot } = declared;
  return declaringSlot === 'items'
    ? itemLabel(index, declaringId)
    : slotLabel(
        declaringSlot,
        declaringId,
        referenceMap(index, declaringSlot).get(declaringId),
      );
}

function putLine(index: RenderIndex, declared: DeclaredRow): string {
  const { row } = declared;
  const itemId = asText(row['itemId']);
  const roomId = asText(row['roomId']);
  const putItem = itemId.length === 0 ? 'any item' : itemLabel(index, itemId);
  return `PUT ${putItem} INTO ${targetLabel(index, declared)} in ${roomName(index, roomId)} (${roomId})${effectSummary(index, row)}`;
}

// Rows declared on a refed target. A wildcard row names no item, so it is
// attributed to the step refing its target in the row's room (P §5.7).
function putTargetLines(step: StepNode, index: RenderIndex): readonly string[] {
  const refedItems = new Set(step.refs.items);
  const refedScenery = new Set(step.refs.scenery);
  const targets: Array<{ slot: ReferenceSlot; id: string }> = [
    ...[...refedItems].map((id) => ({ slot: 'items' as const, id })),
    ...[...refedScenery]
      .filter((id) => !refedItems.has(id))
      .map((id) => ({ slot: 'scenery' as const, id })),
  ];
  const lines: string[] = [];
  for (const { slot, id } of targets) {
    const entry = referenceMap(index, slot).get(id);
    for (const declared of declaredRows(entry, 'targetedPuts', slot)) {
      const { row } = declared;
      const isWildcard = asText(row['itemId']).length === 0;
      if (isWildcard && asText(row['roomId']) !== step.effectiveRoom) continue;
      lines.push(putLine(index, declared));
    }
  }
  return lines;
}

// Rows on an unrefed target that name a refed put item still count (P §5.7).
function putNamedLines(step: StepNode, index: RenderIndex): readonly string[] {
  const refedItems = new Set(step.refs.items);
  const refedScenery = new Set(step.refs.scenery);
  const lines: string[] = [];
  const declaringTargets: ReadonlyArray<
    readonly [ReferenceSlot, ReadonlyMap<string, IndexEntry>]
  > = [
    ['items', index.items],
    ['scenery', index.scenery],
  ];
  for (const [slot, entries] of declaringTargets) {
    for (const [declaringId, entry] of entries) {
      if (refedItems.has(declaringId) || refedScenery.has(declaringId))
        continue;
      for (const declared of declaredRows(entry, 'targetedPuts', slot)) {
        if (refedItems.has(asText(declared.row['itemId']))) {
          lines.push(putLine(index, declared));
        }
      }
    }
  }
  return lines;
}

function putLines(step: StepNode, index: RenderIndex): readonly string[] {
  return [...putTargetLines(step, index), ...putNamedLines(step, index)];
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
): readonly string[] {
  return [
    ...useLines(step, index),
    ...putLines(step, index),
    ...topicLines(step, index),
  ].map((line) => `- ${line}`);
}
