// Code-owned flag producers shared with the flag-graph gate
// (content-toolchain.md §4): the interaction tables and the engine unlock
// verbs set flags no card names, so the graph imports the same tables the gate
// consumes instead of mapping them a second time.

import type {
  AuthoredUseInteraction,
  FlagInteraction,
  PutInteraction,
  TakeInteraction,
} from '../../../src/core/commands/interactionTables.ts';
import {
  AUTHORED_USES,
  PUT_INTERACTIONS,
  TAKE_INTERACTIONS,
  USE_INTERACTIONS,
} from '../../../src/core/commands/interactionTables.ts';
import { addLink } from './edges.ts';
import {
  areaIdOf,
  nodeId,
  type Context,
  type Data,
  type GraphNode,
} from './types.ts';

export interface InteractionGraphSources {
  readonly useInteractions?: readonly FlagInteraction[];
  readonly putInteractions?: readonly PutInteraction[];
  readonly takeInteractions?: readonly TakeInteraction[];
  readonly authoredUses?: readonly AuthoredUseInteraction[];
  readonly interactionTablesText?: string;
}

// Set by the unlock verb in src/core/commands/verbs, not by any card. Shared
// with the flag-graph gate, which accepts these flags as produced.
export const ENGINE_PRODUCED_PREFIXES = ['unlocked:'];
const TABLES_FILE = 'src/core/commands/interactionTables.ts';

type TableName =
  | 'USE_INTERACTIONS'
  | 'AUTHORED_USES'
  | 'PUT_INTERACTIONS'
  | 'TAKE_INTERACTIONS';

interface TableRow {
  readonly table: TableName;
  readonly itemId: string | undefined;
  readonly roomId: string;
  readonly targetId: string | undefined;
  readonly sets: readonly string[];
  readonly requires: readonly string[];
}

// A row is anchored on its item; a scenery instrument is a node too, so it
// anchors on itself. A wildcard row has no item node, so it anchors on the room
// where the interaction happens. A row with no anchor resolves nowhere and
// invents nothing.
function anchorOf(context: Context, row: TableRow): string | undefined {
  const itemId = row.itemId;
  if (itemId !== undefined && context.nodesById.has(itemId)) return itemId;
  return context.nodesById.has(row.roomId) ? row.roomId : undefined;
}

function anchorMetadata(row: TableRow, anchor: string): Data {
  const metadata: Record<string, unknown> = {
    producer: 'interaction-table',
    table: row.table,
    roomId: row.roomId,
    targetId: row.targetId,
  };
  if (row.itemId !== undefined && anchor !== row.itemId) {
    metadata['instrumentId'] = row.itemId;
  }
  return metadata;
}

// Rows in file order so the optional table text can be zipped with itemId
// occurrence order for exact line citations.
function rowsOf(sources: InteractionGraphSources): readonly TableRow[] {
  const rows: TableRow[] = [];
  const useRows = sources.useInteractions ?? USE_INTERACTIONS;
  for (const row of useRows) {
    rows.push({
      table: 'USE_INTERACTIONS',
      itemId: row.itemId,
      roomId: row.roomId,
      targetId: row.targetId,
      sets: row.flags,
      requires: row.requires ?? [],
    });
  }
  const authoredRows = sources.authoredUses ?? AUTHORED_USES;
  for (const row of authoredRows) {
    rows.push({
      table: 'AUTHORED_USES',
      itemId: row.itemId,
      roomId: row.roomId,
      targetId: row.targetId,
      sets: row.setsFlag === undefined ? [] : [row.setsFlag],
      // A rule reads its pattern flags as well as the plain `requires` list.
      requires: [
        ...(row.requires ?? []),
        ...(row.rule?.all ?? []),
        ...(row.rule?.none ?? []),
        ...(row.rule?.rows ?? []).map((entry) => entry.flag),
      ],
    });
  }
  const putRows = sources.putInteractions ?? PUT_INTERACTIONS;
  for (const row of putRows) {
    rows.push({
      table: 'PUT_INTERACTIONS',
      itemId: row.itemId,
      roomId: row.roomId,
      targetId: row.targetId,
      sets: row.flags,
      requires: [],
    });
  }
  const takeRows = sources.takeInteractions ?? TAKE_INTERACTIONS;
  for (const row of takeRows) {
    rows.push({
      table: 'TAKE_INTERACTIONS',
      itemId: row.itemId,
      roomId: row.roomId,
      targetId: undefined,
      sets: [row.groupFlag],
      requires: [],
    });
  }
  return rows;
}

// Line of each row's itemId declaration, aligned per row in file order. A row
// without an itemId (a wildcard row) gets no line; any count mismatch leaves
// citations on the shared L1 fallback rather than guessing a line.
function tableLines(
  sources: InteractionGraphSources,
  rows: readonly TableRow[],
): readonly (number | undefined)[] {
  const text = sources.interactionTablesText;
  if (text === undefined) return [];
  const found: number[] = [];
  const lines = text.split('\n');
  for (const [index, line] of lines.entries()) {
    if (/^\s*itemId:\s*'/u.test(line)) found.push(index + 1);
  }
  const itemRows = rows.filter((row) => row.itemId !== undefined).length;
  if (found.length !== itemRows) return [];
  let next = 0;
  return rows.map((row) => {
    if (row.itemId === undefined) return;
    const line = found[next];
    next += 1;
    return line;
  });
}

// Flags named only by a table row get nodes citing the table file. A flag a
// card also names keeps the card citation, so the canonical record stays the
// authority; a row whose item is not a node invents nothing.
export function emitTableFlagNodes(
  context: Context,
  sources: InteractionGraphSources,
): void {
  const rows = rowsOf(sources);
  const lines = tableLines(sources, rows);
  for (const [index, row] of rows.entries()) {
    const anchor = anchorOf(context, row);
    if (anchor === undefined) continue;
    for (const flag of [...row.sets, ...row.requires]) {
      if (
        flag.length === 0 ||
        context.nodesById.has(flag) ||
        context.flags.has(flag)
      ) {
        continue;
      }
      const path = context.build.cardPaths[anchor] ?? '';
      const node: GraphNode = {
        id: nodeId(flag),
        label: flag,
        source_file: TABLES_FILE,
        source_location: `L${lines[index] ?? 1}`,
        file_type: 'code',
        _origin: 'derived',
        metadata: {
          node_type: 'flag',
          card_path: path,
          area_id: areaIdOf(path),
          namedBy: row.table,
        },
      };
      context.nodes.push(node);
      context.nodesById.set(flag, node);
    }
  }
}

export function emitTableEdges(
  context: Context,
  sources: InteractionGraphSources,
): void {
  for (const row of rowsOf(sources)) {
    const anchor = anchorOf(context, row);
    if (anchor === undefined) continue;
    // A specific row acts on its target, exactly like a card targeted use or
    // put row. A wildcard row has no acting item and never draws the edge, and
    // addLink drops a target with no node, so a dangling reference invents
    // nothing.
    const targetId = row.targetId;
    if (
      targetId !== undefined &&
      row.itemId !== undefined &&
      anchor === row.itemId
    ) {
      addLink(
        context,
        anchor,
        targetId,
        'acts-on',
        anchorMetadata(row, anchor),
      );
    }
    for (const flag of row.sets) {
      addLink(context, anchor, flag, 'sets-flag', anchorMetadata(row, anchor));
    }
    for (const flag of row.requires) {
      addLink(
        context,
        anchor,
        flag,
        'requires-flag',
        anchorMetadata(row, anchor),
      );
    }
  }
}

// The unlock verb sets 'unlocked:<itemId>' at runtime; a flag a card or table
// names gets its producer edge from the fixture item node.
export function emitEngineVerbEdges(context: Context): void {
  for (const node of context.nodes) {
    if (node.metadata['node_type'] !== 'flag') continue;
    for (const prefix of ENGINE_PRODUCED_PREFIXES) {
      if (!node.label.startsWith(prefix)) continue;
      const itemId = node.label.slice(prefix.length);
      addLink(context, itemId, node.label, 'sets-flag', {
        producer: 'engine-unlock-verb',
        flag: node.label,
        itemId,
      });
    }
  }
}
