// Shape-level finding walks over one parsed card: the Zod issue mapping,
// null and todo placeholders, stray authoring keys and the room checks
// (blocked exits, retired aliases). ./schema.ts owns the file loop and the
// YAML-level errors; ./schema/shapes.ts owns the envelope.
import type { Finding } from '../contracts.ts';
import { asArray, asRecord, finding } from '../gates/common.ts';
import { cardShape } from './shapes.ts';

const SHAPE_GATE = 'shape';

// Scaffolds write placeholders such as `todo-name`, `room-todo-start` and
// `todo-description`. Any unresolved placeholder fails authoring validation.
const TODO_PLACEHOLDER = /(?:^|[-_])todo(?:[-_]|$)/iu;

// Authoring-only keys (content-toolchain.md §2). They are legal only inside an
// `authoring:` block; a stray occurrence is a finding.
// `topics` is deliberately absent: it is a legal card-level collection.
const AUTHORING_KEYS: ReadonlySet<string> = new Set([
  'arc',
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
  'quests',
  'topics',
];

// `room` is an authoring key on other kinds, where a puzzle's room lives
// in its authoring block, and a required field on a quest node
// (quests.md §4). The exemption is scoped to `kind: quest` cards at the
// `quests` collection (quests-renderer plan §4), so a stray `room`
// elsewhere still reports.
const QUEST_ENTRY_KEYS: ReadonlySet<string> = new Set(['room']);

export function shapeFinding(
  path: string,
  entry: string,
  message: string,
): Finding {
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

// Room aliases are retired from the card format (plan D1): movement is by
// direction and a room name resolves nowhere. One walk beside
// blockedTextFindings rejects the key so it cannot silently return; a null
// value stays with nullFindings as any other omitted-not-null field.
function retiredAliasFindings(
  path: string,
  rooms: readonly unknown[],
): readonly Finding[] {
  const found: Finding[] = [];
  for (const room of rooms) {
    const record = asRecord(room);
    const aliases = record?.['aliases'];
    if (aliases === undefined || aliases === null) continue;
    const label = String(record?.['id'] ?? path);
    found.push(
      shapeFinding(
        path,
        label,
        `Room '${label}' declares 'aliases', a retired key; remove the field`,
      ),
    );
  }
  return found;
}

// `specialDesc` is retired from actor states (npcs.md §2, §8): `stateDesc`
// is the one examine text. One walk beside retiredAliasFindings rejects the
// key so it cannot silently return; a null value stays with nullFindings as
// any other omitted-not-null field.
function retiredSpecialDescFindings(
  path: string,
  states: readonly unknown[],
): readonly Finding[] {
  const found: Finding[] = [];
  for (const state of states) {
    const record = asRecord(state);
    const specialDesc = record?.['specialDesc'];
    if (specialDesc === undefined || specialDesc === null) continue;
    const label = String(record?.['id'] ?? 'actorStates');
    found.push(
      shapeFinding(
        path,
        label,
        `Actor state '${label}' declares 'specialDesc', a retired key; remove the field`,
      ),
    );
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
  const check = (
    record: Record<string, unknown>,
    entry: string,
    exemptKeys: ReadonlySet<string> | undefined,
  ): void => {
    for (const key of Object.keys(record)) {
      if (
        key === 'authoring' ||
        exemptKeys?.has(key) ||
        !AUTHORING_KEYS.has(key)
      ) {
        continue;
      }
      found.push(
        shapeFinding(
          path,
          entry,
          `Authoring key '${key}' must live inside an authoring block`,
        ),
      );
    }
  };
  check(data, String(data['kind'] ?? path), undefined);
  const definition = asRecord(data['definition']);
  if (definition !== undefined) {
    check(definition, String(definition['id'] ?? 'definition'), undefined);
  }
  for (const key of COLLECTION_KEYS) {
    const collection = data[key];
    if (!Array.isArray(collection)) continue;
    const exemptKeys =
      key === 'quests' && data['kind'] === 'quest'
        ? QUEST_ENTRY_KEYS
        : undefined;
    for (const item of collection) {
      const record = asRecord(item);
      if (record === undefined) continue;
      check(record, String(record['id'] ?? key), exemptKeys);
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
    // An alias array sits on a collection entry too, so its issue names that
    // entry like a variant field. So does a topic `strategy` field: it is not
    // a variant text path, so it is named here rather than through the set
    // above, which keeps that set's null-walk suppression scoped to variants.
    const namesOwner =
      touchesVariant ||
      issue.path.includes('aliases') ||
      issue.path.includes('strategy');
    // A null that is a record value is reported by nullFindings() alone; a
    // bare array-element null has no other reporter, so it stays a schema
    // finding. A string last segment marks the record-value position.
    const isReportedByNullWalk =
      typeof issue.path.at(-1) === 'string' &&
      hasNullRecordValue(valueAtPath(record, issue.path), new Set<object>());
    if (namesOwner && isReportedByNullWalk) continue;
    const fallbackEntry = String(record['kind'] ?? path);
    found.push(
      shapeFinding(
        path,
        namesOwner
          ? entryForIssue(record, issue.path, fallbackEntry)
          : fallbackEntry,
        `Invalid card shape at ${issue.path.join('.') || 'root'}: ${issue.message}`,
      ),
    );
  }
  return found;
}

// Every shape-level finding for one parsed card, in a stable order: the Zod
// issues first, then the walks that own the defects the schema leaves to them.
export function cardFindings(
  record: Record<string, unknown>,
  path: string,
): readonly Finding[] {
  return [
    ...schemaFindings(record, path),
    ...nullFindings(record, path, path, new Set()),
    ...todoFindings(record, path, path, new Set()),
    ...strayFindings(path, record),
    ...blockedTextFindings(path, asArray(record['rooms'])),
    ...retiredAliasFindings(path, asArray(record['rooms'])),
    ...retiredSpecialDescFindings(path, asArray(record['actorStates'])),
  ];
}
