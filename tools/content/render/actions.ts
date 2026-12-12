// Actions derivation for the quest renderer (quests.md §6, §8;
// quests-renderer plan §5.7). Every line comes from card rows on artefacts the
// step refs: no code-owned interaction table is ever consulted, so a producer
// that lives only in code shows no action line until it migrates to a card row.
// A refed topic prints its prompt under its own artefact entry, never here.

import {
  asObjectArray,
  asText,
  isPutDestructive,
  stringList,
} from '../gates/common.ts';
import {
  conditionText,
  effectText,
  itemLabel,
  itemName,
} from './conditions.ts';
import {
  referenceMap,
  roomName,
  type IndexEntry,
  type RenderIndex,
} from './index.ts';
import { targetLabel, targetName } from './artefacts/labels.ts';
import type { StepNode } from './modelTypes.ts';
import { targetedRowKey, type RowCredits } from './producers.ts';

// One Actions line with the command a room-prose change block labels itself
// by. The line keeps its ID-bearing labels; the command uses the bare display
// names, because its label is a human-facing lead-in under the room heading
// and the ID-bearing line already sits in the Actions block above it.
export interface ActionEntry {
  readonly line: string;
  readonly command: string;
  readonly rowKey: string;
  // The credited row's declaring entry, field and raw record, so a
  // player-facing renderer can build a display-name-only command and read the
  // row's effects without a second attribution walk.
  readonly declaringSlot: 'items' | 'scenery';
  readonly declaringId: string;
  readonly field: 'targetedUses' | 'targetedPuts';
  readonly row: Readonly<Record<string, unknown>>;
}

interface DeclaredRow {
  readonly declaringId: string;
  readonly declaringSlot: 'items' | 'scenery';
  readonly field: 'targetedUses' | 'targetedPuts';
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
    field,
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

function useCommand(index: RenderIndex, declared: DeclaredRow): string {
  return `USE ${itemName(index, declared.declaringId)} ON ${targetName(index, asText(declared.row['targetId']))}`;
}

// targetedUses rows print only at their credited producing step (F1):
// the first refing step in the row room whose entry facts satisfy the
// row's `requires`. Credited rows sit in the step's effective room, so the
// effective-room-first ordering below only ever reorders within that room.
function useEntries(
  step: StepNode,
  index: RenderIndex,
  credits: RowCredits,
): readonly ActionEntry[] {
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
  return [...here, ...elsewhere].map((declared) => ({
    line: useLine(index, declared),
    command: useCommand(index, declared),
    rowKey: declared.key,
    declaringSlot: declared.declaringSlot,
    declaringId: declared.declaringId,
    field: declared.field,
    row: declared.row,
  }));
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

function putCommand(index: RenderIndex, declared: DeclaredRow): string {
  const itemId = asText(declared.row['itemId']);
  const putItem = itemId.length === 0 ? 'any item' : itemName(index, itemId);
  return `PUT ${putItem} INTO ${targetName(index, declared.declaringId)}`;
}

function entryOf(index: RenderIndex, declared: DeclaredRow): ActionEntry {
  return {
    line: putLine(index, declared),
    command: putCommand(index, declared),
    rowKey: declared.key,
    declaringSlot: declared.declaringSlot,
    declaringId: declared.declaringId,
    field: declared.field,
    row: declared.row,
  };
}

// Rows declared on a refed target, printing only at their credited step
// (F1): a named row credits the first step refing its put item in the row
// room, a wildcard row the first step refing its target there.
function putTargetEntries(
  step: StepNode,
  index: RenderIndex,
  credits: RowCredits,
): readonly ActionEntry[] {
  const refedItems = new Set(step.refs.items);
  const refedScenery = new Set(step.refs.scenery);
  const targets: Array<{ slot: 'items' | 'scenery'; id: string }> = [
    ...[...refedItems].map((id) => ({ slot: 'items' as const, id })),
    ...[...refedScenery]
      .filter((id) => !refedItems.has(id))
      .map((id) => ({ slot: 'scenery' as const, id })),
  ];
  const entries: ActionEntry[] = [];
  for (const { slot, id } of targets) {
    const entry = referenceMap(index, slot).get(id);
    for (const declared of declaredRows(entry, 'targetedPuts', slot)) {
      if (credits.get(declared.key) !== step.id) continue;
      entries.push(entryOf(index, declared));
    }
  }
  return entries;
}

// Rows on an unrefed target that name a refed put item still count, at the
// step the credit map assigns them to (F1).
function putNamedEntries(
  step: StepNode,
  index: RenderIndex,
  credits: RowCredits,
): readonly ActionEntry[] {
  const refedItems = new Set(step.refs.items);
  const refedScenery = new Set(step.refs.scenery);
  const entries: ActionEntry[] = [];
  const declaringTargets: ReadonlyArray<
    readonly ['items' | 'scenery', ReadonlyMap<string, IndexEntry>]
  > = [
    ['items', index.items],
    ['scenery', index.scenery],
  ];
  for (const [slot, entriesOfSlot] of declaringTargets) {
    for (const [declaringId, entry] of entriesOfSlot) {
      if (refedItems.has(declaringId) || refedScenery.has(declaringId))
        continue;
      for (const declared of declaredRows(entry, 'targetedPuts', slot)) {
        if (
          refedItems.has(asText(declared.row['itemId'])) &&
          credits.get(declared.key) === step.id
        ) {
          entries.push(entryOf(index, declared));
        }
      }
    }
  }
  return entries;
}

function putEntries(
  step: StepNode,
  index: RenderIndex,
  credits: RowCredits,
): readonly ActionEntry[] {
  return [
    ...putTargetEntries(step, index, credits),
    ...putNamedEntries(step, index, credits),
  ];
}

// Every Actions entry for a step: uses then puts, each in the order the
// crediting walk assigned them.
export function actionEntries(
  step: StepNode,
  index: RenderIndex,
  credits: RowCredits,
): readonly ActionEntry[] {
  return [
    ...useEntries(step, index, credits),
    ...putEntries(step, index, credits),
  ];
}
