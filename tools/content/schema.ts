// YAML card shapes. The Zod schema guards the authoring envelope;
// cross-artifact meaning is owned by validate.ts and the nine gates, not by
// this file.
import { parse as parseYaml } from 'yaml';
import { z } from 'zod';
import type { CardSet, Finding, ParseResult } from './contracts.ts';
import { asArray, asRecord, finding } from './gates/common.ts';

const SHAPE_GATE = 'shape';

// Scaffolds write placeholders such as `todo-name`, `room-todo-start` and
// `todo-description`. Any unresolved placeholder fails authoring validation.
const TODO_PLACEHOLDER = /(?:^|[-_])todo(?:[-_]|$)/iu;

const KINDS = [
  'area',
  'npc',
  'quiz',
  'puzzle',
  'hazard',
  'hint',
  'spec-topics',
] as const;

const entryShape = z.object({ id: z.string() }).passthrough();
const entriesShape = z.array(entryShape).optional();
// A covered text field is a non-blank plain string or a strict block whose
// variants are tried in order before its required default
// (conditional-text.md §Content pipeline). Block blankness stays with the
// boot owner in VariantTextValidation, so `default` and variant `text` are
// plain strings here. A variant `when` need only be a mapping here: kind
// presence, stringness and known-ness are owned solely by conditionProblems
// in src/core/rules/ConditionValidation.ts at authoring and boot, while a
// non-mapping `when` stays a shape finding because the variant enumerator
// skips non-record conditions rather than reporting them.
const variantWhenShape = z.record(z.string(), z.unknown());
const variantEntryShape = z
  .object({ when: variantWhenShape, text: z.string() })
  .strict();
const variantBlockShape = z
  .object({
    default: z.string(),
    variants: z.array(variantEntryShape).nonempty(),
  })
  .strict();
const nonBlankTextShape = z
  .string()
  .refine((value) => value.trim().length > 0, {
    message: 'must be a non-blank string; omit the field when absent',
  });
const variantTextShape = z.union([nonBlankTextShape, variantBlockShape], {
  message: 'must be a string or a variant block object',
});
// One alias entry shape for every owner: a plain string or an object with a
// name and an optional scope shorthand. The adapter parses it once through
// parseAliasEntry, so no gate re-reads an authored form (plan §4.3).
const aliasScopeShape = z.union([z.string(), z.array(z.string())]);
const aliasEntryShape = z.union([
  z.string(),
  z.object({ name: z.string(), scope: aliasScopeShape.optional() }),
]);
const useTextShape = z.object({
  success: variantTextShape,
  blocked: variantTextShape.optional(),
});
// The effect kind is deliberately left as a string. The shape keeps an
// out-of-union kind verbatim so the authoring gate can name it in a finding.
const targetedUseEffectShape = z.object({ kind: z.string() }).passthrough();
const targetedUseShape = z.object({
  targetId: z.string(),
  roomId: z.string(),
  requires: z.array(z.string()).optional(),
  effects: z.array(targetedUseEffectShape),
});
// The put row mirrors the use row: the effect shape stays shared so an
// out-of-union kind is kept verbatim for the authoring gate. Unsupported row
// keys are a validator rule, so no `.strict()` here (targeted-puts plan §2.7).
const targetedPutShape = z.object({
  itemId: z.string().optional(),
  roomId: z.string(),
  effects: z.array(targetedUseEffectShape).optional(),
  text: z.string().optional(),
  speaksItemText: z.boolean().optional(),
  speaksTargetText: z.boolean().optional(),
  destroysItem: z.boolean().optional(),
});
const itemShape = entryShape.extend({
  description: variantTextShape.optional(),
  refusalText: variantTextShape.optional(),
  useText: useTextShape.optional(),
  interactionText: useTextShape.optional(),
  unlockText: variantTextShape.optional(),
  targetedUses: z.array(targetedUseShape).optional(),
  targetedPuts: z.array(targetedPutShape).optional(),
  // D3: only the literal `duck` marks an optional collectible; any other
  // value fails this shape (content-toolchain.md §2).
  collection: z.literal('duck').optional(),
});
const itemsShape = z.array(itemShape).optional();
// An actor may carry an optional runtime display form; a supplied non-string
// value fails this shape (content-toolchain.md §2).
const actorShape = entryShape.extend({ displayName: z.string().optional() });
const actorsShape = z.array(actorShape).optional();
// Authored exits may supply optional in-world denial prose and per-state
// location notes. Every other exit key stays permitted via passthrough.
const exitShape = z
  .object({
    blockedText: z.string().optional(),
    stateText: z.record(z.string(), z.string()).optional(),
  })
  .passthrough();
// Room scenery: the canonical entry carries `id`, scoped `aliases` and a
// conditional `description`. `name` is still read for the pre-migration card
// shape, and presence of an identity is owned by interactionShapeProblems.
const sceneryShape = z
  .object({
    id: z.string().optional(),
    name: z.string().optional(),
    aliases: z.array(aliasEntryShape).optional(),
    description: variantTextShape.optional(),
  })
  .passthrough();
const roomShape = entryShape.extend({
  description: variantTextShape.optional(),
  exits: z.array(exitShape).optional(),
  scenery: z.array(sceneryShape).optional(),
});
const roomsShape = z.array(roomShape).optional();
// A topic response element is a covered text field, so the same variant shape
// applies to each responses[] entry (plan §4.3, conditional-text.md
// §Content pipeline).
const conversationTopicShape = entryShape.extend({
  responses: z.array(variantTextShape).optional(),
});

// One envelope covers every kind; the kind-specific collections are optional
// because a card holds only the collections its kind owns.
const cardShape = z
  .object({
    kind: z.enum(KINDS),
    areaId: z.string().optional(),
    status: z.enum(['draft', 'reviewed', 'approved']).optional(),
    topicIds: z.array(z.string()).optional(),
    definition: entryShape.optional(),
    worlds: entriesShape,
    rooms: roomsShape,
    items: itemsShape,
    actors: actorsShape,
    actorStates: entriesShape,
    conversationTopics: z.array(conversationTopicShape).optional(),
    conversationNodes: entriesShape,
    quizzes: entriesShape,
    questions: entriesShape,
    puzzles: entriesShape,
    hazards: entriesShape,
    hintSequences: entriesShape,
    topics: entriesShape,
  })
  .passthrough();

// Authoring-only keys (content-toolchain.md §2). They are legal only inside an
// `authoring:` block; a stray occurrence is a finding.
// `topics` is deliberately absent: it is a legal card-level collection.
const AUTHORING_KEYS: ReadonlySet<string> = new Set([
  'interesting',
  'pillar',
  'useNotes',
  'fixtureNotes',
  'telegraph',
  'clues',
  'role',
  'voice',
  'motivation',
  'relationship',
  'characterNotes',
  'misconception',
  'assessmentObjective',
  'difficulty',
  'delivery',
  'note',
  'beats',
  'duckBeats',
  'conventions',
  'counterplay',
  'dialoguePlan',
  'framing',
  'form',
  'hintsNote',
  'notes',
  'nameOrigin',
  'ownership',
  'producedBy',
  'profile',
  'reason',
  'reliance',
  'reserved',
  'siblingCheck',
  'spec',
  'specCheck',
  'stickyReason',
  'task',
  'verbalTic',
  'voiceSamples',
  'worldIdNote',
  'assumption',
  'stalledStep',
  'deliverer',
  'fairness',
  'counterProducers',
  'room',
  'quest',
  'teachingIntent',
  'sensory',
  'spatial',
  'atmosphere',
  'motifs',
  'tone',
  'fixtures',
  'noteIntent',
  'readability',
  'glossary',
  'scoring',
  'depth',
  'withheld',
  'accuracy',
  'sources',
  'blocker',
  'tools',
]);

const COLLECTION_KEYS: readonly string[] = [
  'worlds',
  'rooms',
  'items',
  'actors',
  'actorStates',
  'conversationTopics',
  'conversationNodes',
  'quizzes',
  'questions',
  'puzzles',
  'hazards',
  'hintSequences',
  'topics',
];

function shapeFinding(path: string, entry: string, message: string): Finding {
  return finding(path, entry, message, SHAPE_GATE);
}

// Path segments a variant text field can appear under. A shape issue on one
// of these names the owning room, item or conversation-topic entry, and a null
// in a record-value position within the value at such a path is reported only
// by nullFindings() below (Zod collapses nested block failures to the field
// path), so one defect yields one finding. Bare array-element nulls are not
// suppressed: nullFindings() does not report them, so the schema finding
// stays their only report.
const VARIANT_PATH_SEGMENTS: ReadonlySet<string> = new Set([
  'description',
  'refusalText',
  'unlockText',
  'useText',
  'interactionText',
  'success',
  'blocked',
  'responses',
  'default',
  'variants',
  'when',
  'text',
]);

function valueAtPath(
  record: Record<string, unknown>,
  path: readonly PropertyKey[],
): unknown {
  let current: unknown = record;
  for (const segment of path) {
    if (Array.isArray(current)) {
      current = typeof segment === 'number' ? current[segment] : undefined;
    } else {
      const currentRecord = asRecord(current);
      current =
        currentRecord !== undefined && typeof segment === 'string'
          ? currentRecord[segment]
          : undefined;
    }
  }
  return current;
}

// True when `value` holds a null in a record-value position: null itself
// at the issue path, or null as the value of a record key at any depth,
// including records nested inside arrays. Bare array-element nulls do not
// count, because nullFindings() never reports them — suppressing an issue
// for one would leave the defect with no reporter at all. Zod reports a
// nested block failure (for example a null block `default`) at the field
// path, so the exact-null check is not enough to leave such a defect to
// nullFindings() alone.
function hasNullRecordValue(
  value: unknown,
  seen: ReadonlySet<object>,
): boolean {
  if (value === null) return true;
  if (Array.isArray(value)) {
    if (seen.has(value)) return false;
    const nextSeen = new Set<object>(seen);
    nextSeen.add(value);
    return value.some(
      (child) => child !== null && hasNullRecordValue(child, nextSeen),
    );
  }
  const record = asRecord(value);
  if (record === undefined || seen.has(record)) return false;
  const nextSeen = new Set<object>(seen);
  nextSeen.add(record);
  return Object.values(record).some((child) =>
    hasNullRecordValue(child, nextSeen),
  );
}

function entryForIssue(
  record: Record<string, unknown>,
  path: readonly PropertyKey[],
  fallback: string,
): string {
  let current: unknown = record;
  let entry: string | undefined;
  for (const segment of path) {
    if (typeof segment === 'number' && Array.isArray(current)) {
      const item: unknown = current[segment];
      const itemRecord = asRecord(item);
      const id: unknown = itemRecord?.['id'];
      if (typeof id === 'string' && id.length > 0) entry = id;
      current = item;
    } else if (typeof segment === 'string') {
      const currentRecord = asRecord(current);
      current =
        currentRecord === undefined ? undefined : currentRecord[segment];
    } else {
      current = undefined;
    }
  }
  return entry ?? fallback;
}

function nullFindings(
  value: unknown,
  path: string,
  entry: string,
  seen: ReadonlySet<object>,
): readonly Finding[] {
  const record = asRecord(value);
  if (record !== undefined) {
    if (seen.has(record)) return [];
    const nextSeen = new Set(seen);
    nextSeen.add(record);
    const label = typeof record['id'] === 'string' ? record['id'] : entry;
    return Object.entries(record).flatMap(([key, child]) => {
      if (child === null) {
        return [
          shapeFinding(
            path,
            label,
            `Optional field '${key}' must be omitted, not set to null; omit the field entirely`,
          ),
        ];
      }
      return nullFindings(child, path, label, nextSeen);
    });
  }
  if (Array.isArray(value)) {
    if (seen.has(value)) return [];
    const nextSeen = new Set(seen);
    nextSeen.add(value);
    return value.flatMap((child) => nullFindings(child, path, entry, nextSeen));
  }
  return [];
}

// An authored exit denial is optional, but a supplied one must be
// non-empty prose, never a blank or non-string placeholder.
function blockedTextFinding(
  path: string,
  label: string,
  value: unknown,
): readonly Finding[] {
  if (value === undefined || value === null) return [];
  if (typeof value !== 'string') {
    return [
      shapeFinding(
        path,
        label,
        'blockedText must be a string when present; omit the field or provide non-empty prose',
      ),
    ];
  }
  return value.trim().length === 0
    ? [
        shapeFinding(
          path,
          label,
          'blockedText is blank; omit the field or provide non-empty prose',
        ),
      ]
    : [];
}

function blockedTextFindings(
  path: string,
  rooms: readonly unknown[],
): readonly Finding[] {
  const found: Finding[] = [];
  for (const room of rooms) {
    const record = asRecord(room);
    if (record === undefined) continue;
    const label = String(record['id'] ?? path);
    const exits = asArray(record['exits']);
    for (const candidate of exits) {
      const exit = asRecord(candidate);
      if (exit === undefined) continue;
      found.push(...blockedTextFinding(path, label, exit['blockedText']));
    }
  }
  return found;
}

function todoFindings(
  value: unknown,
  path: string,
  entry: string,
  seen: ReadonlySet<object>,
): readonly Finding[] {
  const record = asRecord(value);
  if (record !== undefined) {
    if (seen.has(record)) return [];
    const nextSeen = new Set(seen);
    nextSeen.add(record);
    const label = typeof record['id'] === 'string' ? record['id'] : entry;
    return Object.entries(record).flatMap(([key, child]) => {
      if (typeof child === 'string' && TODO_PLACEHOLDER.test(child)) {
        return [
          shapeFinding(
            path,
            label,
            `Unresolved todo placeholder '${child}' in '${key}'; populate it before review or generation`,
          ),
        ];
      }
      return todoFindings(child, path, label, nextSeen);
    });
  }
  if (Array.isArray(value)) {
    if (seen.has(value)) return [];
    const nextSeen = new Set(seen);
    nextSeen.add(value);
    return value.flatMap((child) => todoFindings(child, path, entry, nextSeen));
  }
  return [];
}

// The stray-authoring-key walk (content-toolchain.md §2, D4) reaches the card
// record, a card's `definition:` record and one level of collection entries.
// It stops there: a nested record holds runtime shapes, so an effect array's
// `reason:` is a runtime field rather than an authoring key.
function strayFindings(
  path: string,
  data: Record<string, unknown>,
): readonly Finding[] {
  const found: Finding[] = [];
  const check = (record: Record<string, unknown>, entry: string): void => {
    for (const key of Object.keys(record)) {
      if (key === 'authoring' || !AUTHORING_KEYS.has(key)) continue;
      found.push(
        shapeFinding(
          path,
          entry,
          `Authoring key '${key}' must live inside an authoring block`,
        ),
      );
    }
  };
  check(data, String(data['kind'] ?? path));
  const definition = asRecord(data['definition']);
  if (definition !== undefined) {
    check(definition, String(definition['id'] ?? 'definition'));
  }
  for (const key of COLLECTION_KEYS) {
    const collection = data[key];
    if (!Array.isArray(collection)) continue;
    for (const item of collection) {
      const record = asRecord(item);
      if (record === undefined) continue;
      check(record, String(record['id'] ?? key));
    }
  }
  return found;
}

function schemaFindings(
  record: Record<string, unknown>,
  path: string,
): readonly Finding[] {
  const result = cardShape.safeParse(record);
  if (result.success) return [];
  const found: Finding[] = [];
  for (const issue of result.error.issues) {
    const touchesVariant = issue.path.some(
      (segment) =>
        typeof segment === 'string' && VARIANT_PATH_SEGMENTS.has(segment),
    );
    if (
      touchesVariant &&
      hasNullRecordValue(valueAtPath(record, issue.path), new Set<object>())
    ) {
      continue;
    }
    const fallbackEntry = String(record['kind'] ?? path);
    found.push(
      shapeFinding(
        path,
        touchesVariant
          ? entryForIssue(record, issue.path, fallbackEntry)
          : fallbackEntry,
        `Invalid card shape at ${issue.path.join('.') || 'root'}: ${issue.message}`,
      ),
    );
  }
  return found;
}

export function parseCardSet(cards: CardSet): ParseResult {
  const findings: Finding[] = [];
  const parsed: Record<string, Record<string, unknown>> = {};

  for (const file of cards.files) {
    let value: unknown;
    try {
      value = parseYaml(file.text);
    } catch (error: unknown) {
      const detail = error instanceof Error ? error.message : String(error);
      findings.push(
        shapeFinding(file.path, file.path, `YAML parse error: ${detail}`),
      );
      continue;
    }
    const record = asRecord(value);
    if (record === undefined) {
      findings.push(
        shapeFinding(file.path, file.path, 'A card must be a YAML mapping'),
      );
      continue;
    }
    findings.push(
      ...schemaFindings(record, file.path),
      ...nullFindings(record, file.path, file.path, new Set()),
      ...todoFindings(record, file.path, file.path, new Set()),
      ...strayFindings(file.path, record),
      ...blockedTextFindings(file.path, asArray(record['rooms'])),
    );
    parsed[file.path] = record;
  }

  return { findings, parsed };
}
