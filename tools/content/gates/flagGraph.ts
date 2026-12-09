// flag-graph gate: every consumed flag has a live producer. Consumers are
// `flag-set` conditions and `targetedUses` `requires` entries anywhere in the
// card set; producers are card `set-flag` effects, the code-owned interaction
// tables and the engine lock verbs (content-toolchain.md §4).

import type { Finding, ParsedCardSet } from '../contracts.ts';
import {
  AUTHORED_USES,
  PUT_INTERACTIONS,
  TAKE_INTERACTIONS,
  USE_INTERACTIONS,
} from '../../../src/core/commands/interactionTables.ts';
import { asRecord, asText, finding } from './common.ts';

// Set by the unlock verb in src/core/commands/verbs, not by any card.
const ENGINE_PRODUCED_PREFIXES = ['unlocked:'];

interface Usage {
  readonly flag: string;
  readonly path: string;
  readonly entry: string;
}

function tableProducers(): Set<string> {
  const flags = new Set<string>();
  for (const row of USE_INTERACTIONS)
    for (const flag of row.flags) flags.add(flag);
  for (const row of PUT_INTERACTIONS)
    for (const flag of row.flags) flags.add(flag);
  for (const row of AUTHORED_USES) {
    if (row.setsFlag !== undefined) flags.add(row.setsFlag);
  }
  for (const row of TAKE_INTERACTIONS) flags.add(row.groupFlag);
  return flags;
}

// The unified lock state a condition reads, or undefined for another kind
// (content-toolchain.md §4).
function lockFlagOf(record: Record<string, unknown>): string | undefined {
  const kind = asText(record['kind']);
  if (kind !== 'item-open' && kind !== 'item-unlocked') return undefined;
  const itemId = asText(record['itemId']);
  if (itemId.length === 0) return undefined;
  return `${kind === 'item-open' ? 'open' : 'unlocked'}:${itemId}`;
}

// Records one record's flag role. `set-flag` effects produce; `flag-set`
// conditions, `item-open`/`item-unlocked` conditions and `requires` string
// lists consume.
function collectRecord(
  record: Record<string, unknown>,
  path: string,
  label: string,
  producers: Set<string>,
  usages: Usage[],
): void {
  const kind = asText(record['kind']);
  if (kind === 'set-flag' || kind === 'flag-set') {
    const flag = asText(record['flag']);
    if (flag.length === 0) return;
    if (kind === 'set-flag') {
      producers.add(flag);
    } else {
      usages.push({ flag, path, entry: label });
    }
    return;
  }
  const lockFlag = lockFlagOf(record);
  if (lockFlag !== undefined) {
    usages.push({ flag: lockFlag, path, entry: label });
    return;
  }
  const requires = record['requires'];
  if (!Array.isArray(requires)) return;
  for (const item of requires) {
    const flag = asText(item);
    if (flag.length > 0) usages.push({ flag, path, entry: label });
  }
}

// Walks one card without mutating it. `authoring:` blocks are skipped because
// the generator drops them; a condition-shaped record there is prose, not a
// runtime consumer. The entry label follows the nearest ancestor `id`.
function walkCard(
  card: { readonly path: string; readonly data: Record<string, unknown> },
  producers: Set<string>,
  usages: Usage[],
): void {
  const walk = (value: unknown, entry: string): void => {
    if (Array.isArray(value)) {
      for (const child of value) walk(child, entry);
      return;
    }
    const record = asRecord(value);
    if (record === undefined) return;
    const ownId = asText(record['id']);
    const label = ownId.length > 0 ? ownId : entry;
    collectRecord(record, card.path, label, producers, usages);
    for (const [key, child] of Object.entries(record)) {
      if (key !== 'authoring') walk(child, label);
    }
  };
  walk(card.data, card.path);
}

function isEngineProduced(flag: string): boolean {
  return ENGINE_PRODUCED_PREFIXES.some((prefix) => flag.startsWith(prefix));
}

export function checkFlagGraph(cards: ParsedCardSet): readonly Finding[] {
  const producers = tableProducers();
  const usages: Usage[] = [];
  for (const card of cards.cards) walkCard(card, producers, usages);
  return usages
    .filter(
      (usage) => !producers.has(usage.flag) && !isEngineProduced(usage.flag),
    )
    .map((usage) =>
      finding(
        usage.path,
        usage.entry,
        `flag '${usage.flag}' is required here but no card effect, interaction table or engine verb sets it`,
        'flag-graph',
      ),
    );
}
