// Raw structural scan for the `quest-content` gate: duplicate and prefix
// IDs, stray and misplaced filled fields, and quest-card envelope keys over
// the raw tree. The walk skips misplaced subtrees, so this scan recurses
// through every `steps`/`chains` list of the raw tree, classifying each
// node by its position and keys (and, for shapes the walk drops, by the
// id prefix the walk classes them by). One owner for raw-tree placement
// checks; the typed walk in render/model.ts owns resolution and
// completeness over placed nodes.

import type { Finding, ParsedCard } from '../contracts.ts';
import { directoryOf } from '../catalogues.ts';
import { asRecord, asText, finding } from './common.ts';

export const GATE = 'quest-content';

// --- Envelope keys ---------------------------------------------------------

function directorySegment(path: string): string {
  return directoryOf(path).split('/').at(-1) ?? '';
}

// Envelope findings for one quests card: a missing `status`, `areaId` or
// `quests` key is one error each, and an `areaId` that differs from the
// card directory segment is one error. A present but invalid `status` or a
// non-array `quests` value is left to the schema gate; the walk already
// treats those as draft / empty respectively.
export function envelopeFindings(
  questCards: readonly ParsedCard[],
): readonly Finding[] {
  const found: Finding[] = [];
  for (const card of questCards) {
    const entry = directorySegment(card.path) || card.path;
    const push = (message: string): void => {
      found.push(finding(card.path, entry, message, GATE));
    };
    if (!Object.hasOwn(card.data, 'status')) {
      push("missing 'status' on quest card");
    }
    if (Object.hasOwn(card.data, 'areaId')) {
      const segment = directorySegment(card.path);
      const declared = asText(card.data['areaId']);
      if (declared !== segment && segment.length > 0) {
        push(
          `'areaId' '${declared}' does not match card directory '${segment}'`,
        );
      }
    } else {
      push("missing 'areaId' on quest card");
    }
    if (!Object.hasOwn(card.data, 'quests')) {
      push("missing 'quests' on quest card");
    }
  }
  return found;
}

// --- Raw node scan: duplicate IDs, prefixes, stray/misplaced fields--------

type NodeKind = 'quest' | 'group' | 'chain' | 'step';

const NODE_PREFIX: Readonly<Record<NodeKind, string>> = {
  quest: 'quest-',
  group: 'group-',
  chain: 'chain-',
  step: 'step-',
};

// Narrative fields authored only on the quest root.
const ROOT_ONLY_FIELDS = [
  'premise',
  'goal',
  'startingPoint',
  'midpoint',
  'payoff',
] as const;

interface Occurrence {
  readonly id: string;
  readonly kind: NodeKind;
  readonly path: string;
}

function stepsChildKind(
  parent: NodeKind,
  raw: Record<string, unknown>,
): NodeKind {
  const hasChains = Array.isArray(raw['chains']);
  const hasSteps = Array.isArray(raw['steps']);
  const id = asText(raw['id']);
  if (parent === 'quest') {
    if (hasChains) return 'group';
    if (hasSteps) return 'chain';
    // The walk drops a quest-level `group-` entry with no `steps` list
    // as a misplaced group (`walkEntries` in render/model.ts), so its
    // prefix is checked as a group, not as a step: the depth finding
    // is the only one that node earns.
    return id.startsWith('group-') ? 'group' : 'step';
  }
  if (hasChains && !hasSteps) return 'group';
  if (parent === 'group' && hasSteps) return 'chain';
  // The walk drops a `chain-` entry carrying its own `steps` list
  // (`walkChain` in render/model.ts), so its prefix is checked as a
  // chain, not as a step. A plain step (no `steps` list) keeps the
  // step prefix check.
  if (hasSteps && id.startsWith('chain-')) return 'chain';
  return 'step';
}

function chainsChildKind(raw: Record<string, unknown>): NodeKind {
  const hasChains = Array.isArray(raw['chains']);
  const hasSteps = Array.isArray(raw['steps']);
  return hasChains && !hasSteps ? 'group' : 'chain';
}

function childRecords(
  raw: Record<string, unknown>,
  key: string,
): readonly Record<string, unknown>[] {
  const value = raw[key];
  return Array.isArray(value)
    ? value.flatMap((child) =>
        typeof child === 'object' && child !== null && !Array.isArray(child)
          ? [child as Record<string, unknown>]
          : [],
      )
    : [];
}

function hasFilledList(value: unknown): boolean {
  return (
    (Array.isArray(value) && value.length > 0) ||
    (typeof value === 'string' && value.length > 0)
  );
}

function hasFilledReferences(raw: Record<string, unknown>): boolean {
  const references = asRecord(raw['refs']);
  return (
    references !== undefined &&
    Object.values(references).some(
      (value) =>
        hasFilledList(value) ||
        (typeof value === 'number' && Number.isFinite(value)),
    )
  );
}

// Stray fields placed on no non-root node, with where each belongs.
const STRAY_FIELDS: readonly (readonly [string, string])[] = [
  ...ROOT_ONLY_FIELDS.map(
    (field) => [field, 'it belongs on the quest root'] as const,
  ),
  ['order', 'it belongs on no group, chain or step'],
  ['requires', 'it belongs on no non-root node'],
];

const REFS_MISPLACED_KINDS: ReadonlySet<NodeKind> = new Set([
  'quest',
  'group',
  'chain',
]);
// `plainTakes` is step-only action metadata (quests.md §5): the renderer
// ignores it elsewhere, so placement is this gate's finding.
const PLAIN_TAKES_MISPLACED_KINDS: ReadonlySet<NodeKind> = new Set([
  'quest',
  'group',
  'chain',
]);
const HAZARDS_MISPLACED_KINDS: ReadonlySet<NodeKind> = new Set([
  'chain',
  'step',
]);

function fieldFinding(
  path: string,
  entry: string,
  kind: NodeKind,
  field: string,
  placed: string,
): Finding {
  return finding(
    path,
    entry,
    `field '${field}' on ${kind} '${entry}' is misplaced: ${placed}`,
    GATE,
  );
}

// One finding per stray field present on a non-root node.
function strayFieldFindings(
  raw: Record<string, unknown>,
  kind: NodeKind,
  path: string,
  entry: string,
): readonly Finding[] {
  if (kind === 'quest') return [];
  const found = STRAY_FIELDS.flatMap(([field, placed]) =>
    Object.hasOwn(raw, field) && raw[field] !== undefined
      ? [fieldFinding(path, entry, kind, field, placed)]
      : [],
  );
  if (asText(raw['completesWith']).trim().length > 0) {
    found.push(
      fieldFinding(
        path,
        entry,
        kind,
        'completesWith',
        'it belongs on the quest root',
      ),
    );
  }
  return found;
}

// One finding per misplaced filled field (`refs`, top-level `hazards`)
// outside its placed home. Misplaced values earn no finding here beyond
// placement: resolution and home counting read only placed fields.
function misplacedFieldFindings(
  raw: Record<string, unknown>,
  kind: NodeKind,
  path: string,
  entry: string,
): readonly Finding[] {
  const found: Finding[] = [];
  if (REFS_MISPLACED_KINDS.has(kind) && hasFilledReferences(raw)) {
    found.push(
      fieldFinding(path, entry, kind, 'refs', "'refs' belongs on a step"),
    );
  }
  if (HAZARDS_MISPLACED_KINDS.has(kind) && hasFilledList(raw['hazards'])) {
    found.push(
      fieldFinding(
        path,
        entry,
        kind,
        'hazards',
        "'hazards' belongs on the quest root or a group",
      ),
    );
  }
  if (
    PLAIN_TAKES_MISPLACED_KINDS.has(kind) &&
    Object.hasOwn(raw, 'plainTakes') &&
    raw['plainTakes'] !== undefined
  ) {
    found.push(
      fieldFinding(
        path,
        entry,
        kind,
        'plainTakes',
        "'plainTakes' belongs on a step",
      ),
    );
  }
  return found;
}

function nodeFieldFindings(
  raw: Record<string, unknown>,
  kind: NodeKind,
  path: string,
): readonly Finding[] {
  const id = asText(raw['id']);
  const entry = id.length > 0 ? id : kind;
  return [
    ...strayFieldFindings(raw, kind, path, entry),
    ...misplacedFieldFindings(raw, kind, path, entry),
  ];
}

function scanNode(
  raw: Record<string, unknown>,
  kind: NodeKind,
  path: string,
  occurrences: Occurrence[],
  fieldFindings: Finding[],
): void {
  const id = asText(raw['id']);
  if (id.length > 0) occurrences.push({ id, kind, path });
  fieldFindings.push(...nodeFieldFindings(raw, kind, path));
  for (const child of childRecords(raw, 'steps')) {
    scanNode(
      child,
      stepsChildKind(kind, child),
      path,
      occurrences,
      fieldFindings,
    );
  }
  for (const child of childRecords(raw, 'chains')) {
    scanNode(child, chainsChildKind(child), path, occurrences, fieldFindings);
  }
}

export function rawTreeFindings(
  questCards: readonly ParsedCard[],
): readonly Finding[] {
  const occurrences: Occurrence[] = [];
  const found: Finding[] = [];
  for (const card of questCards) {
    const quests = card.data['quests'];
    if (!Array.isArray(quests)) continue;
    for (const quest of quests) {
      if (typeof quest !== 'object' || quest === null || Array.isArray(quest))
        continue;
      scanNode(
        quest as Record<string, unknown>,
        'quest',
        card.path,
        occurrences,
        found,
      );
    }
  }
  for (const occurrence of occurrences) {
    const prefix = NODE_PREFIX[occurrence.kind];
    if (!occurrence.id.startsWith(prefix)) {
      found.push(
        finding(
          occurrence.path,
          occurrence.id,
          `${occurrence.kind} id '${occurrence.id}' must start with '${prefix}'`,
          GATE,
        ),
      );
    }
  }
  const counts = new Map<string, { count: number; path: string }>();
  for (const occurrence of occurrences) {
    const seen = counts.get(occurrence.id);
    counts.set(occurrence.id, {
      count: (seen?.count ?? 0) + 1,
      path: seen?.path ?? occurrence.path,
    });
  }
  for (const [id, seen] of counts) {
    if (seen.count > 1) {
      found.push(
        finding(seen.path, id, `duplicate quest node id '${id}'`, GATE),
      );
    }
  }
  return found;
}
