// Boot-time variant-text semantics from conditional-text.md §Validation.
// textVariantsOf() is the one enumerator over every covered room, item,
// scenery and topic text field, driven by the VARIANT_TEXT_FIELDS registry; a
// new variant-bearing field is one registry line. variantTextProblems() is the
// only owner of block blankness and also owns duplicate and shadowed variants,
// the pairwise exclusivity rule for scenery variants, and the room-description
// self-visit rule. Condition references are checked separately through
// conditionProblems() in src/core/rules/ConditionValidation.ts.
import type { Condition } from '../core/rules/Condition';
import {
  conditionProblems,
  type ConditionTargets,
} from '../core/rules/ConditionValidation.ts';
import { doesEntail, isExclusive } from '../core/rules/ConditionEntailment.ts';
import { variantsOf } from './ConditionalText.ts';
import { selfVisitProblems } from './SelfVisit.ts';

export type VariantOwnerKind = 'room' | 'item' | 'scenery' | 'topic';

export type TextVariantEntry =
  | {
      readonly owner: string;
      readonly ownerId: string;
      readonly ownerKind: VariantOwnerKind;
      readonly field: string;
      readonly kind: 'default';
      readonly text: string;
    }
  | {
      readonly owner: string;
      readonly ownerId: string;
      readonly ownerKind: VariantOwnerKind;
      readonly field: string;
      readonly kind: 'variant';
      readonly when: Condition;
      readonly text: string;
    };

// One condition defect found in a variant, with its owning room, item, scenery
// or topic so the content-ids gate can name the owning card and entry.
export interface VariantConditionProblem {
  readonly message: string;
  readonly ownerId: string;
  readonly ownerKind: VariantOwnerKind;
}

type VariantEntry = Extract<TextVariantEntry, { readonly kind: 'variant' }>;

// A registry entry is a dotted path from the owner record to the text field.
// `each` marks a field that holds a list of conditional-text values, such as a
// topic's responses, so every element is enumerated as its own field and two
// blocks in one list are never grouped together.
interface VariantField {
  readonly field: string;
  readonly each?: boolean;
}

// The single enumerator registry, keyed by owner kind (plan §4.1). A nested
// collection such as rooms[].scenery is walked by its own row. Adding a
// variant-bearing field anywhere is one line here; every reader goes through
// textVariantsOf() so no second walk exists.
export const VARIANT_TEXT_FIELDS: Readonly<
  Record<VariantOwnerKind, readonly VariantField[]>
> = {
  room: [{ field: 'description' }],
  item: [
    { field: 'description' },
    { field: 'refusalText' },
    { field: 'unlockText' },
    { field: 'useText.success' },
    { field: 'useText.blocked' },
    { field: 'interactionText.success' },
    { field: 'interactionText.blocked' },
  ],
  scenery: [{ field: 'description' }],
  topic: [{ field: 'responses', each: true }],
};

// One owner label per kind, so every problem message and the card-path
// mappings in the adapter and the content-ids gate share the same prefix.
const OWNER_LABELS: Readonly<
  Record<VariantOwnerKind, (ownerId: string) => string>
> = {
  room: (ownerId) => `Room '${ownerId}'`,
  item: (ownerId) => `Item '${ownerId}'`,
  scenery: (ownerId) => `Scenery '${ownerId}'`,
  topic: (ownerId) => `Topic '${ownerId}'`,
};

function asRecord(
  value: unknown,
): Readonly<Record<string, unknown>> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Readonly<Record<string, unknown>>)
    : undefined;
}

// Walks a dotted registry path through nested records; a missing or non-record
// holder yields undefined, matching the old hand-walked item fields.
export function fieldValue(
  owner: Readonly<Record<string, unknown>>,
  path: string,
): unknown {
  let current: unknown = owner;
  for (const key of path.split('.')) {
    const record = asRecord(current);
    if (record === undefined) return undefined;
    current = record[key];
  }
  return current;
}

function collectOne(
  entries: TextVariantEntry[],
  owner: string,
  ownerId: string,
  ownerKind: VariantOwnerKind,
  field: string,
  value: unknown,
): void {
  const record = asRecord(value);
  if (record !== undefined && typeof record['default'] === 'string') {
    entries.push({
      owner,
      ownerId,
      ownerKind,
      field,
      kind: 'default',
      text: record['default'],
    });
  }
  for (const variant of variantsOf(value)) {
    entries.push({
      owner,
      ownerId,
      ownerKind,
      field,
      kind: 'variant',
      when: variant.when,
      text: variant.text,
    });
  }
}

function collectField(
  entries: TextVariantEntry[],
  owner: string,
  ownerId: string,
  ownerKind: VariantOwnerKind,
  spec: VariantField,
  record: Readonly<Record<string, unknown>>,
): void {
  const value = fieldValue(record, spec.field);
  if (spec.each !== true) {
    collectOne(entries, owner, ownerId, ownerKind, spec.field, value);
    return;
  }
  if (!Array.isArray(value)) return;
  for (const [index, element] of value.entries()) {
    collectOne(
      entries,
      owner,
      ownerId,
      ownerKind,
      `${spec.field}.${index}`,
      element,
    );
  }
}

function ownerIdOf(record: Readonly<Record<string, unknown>>): string {
  const id: unknown = record['id'];
  return typeof id === 'string' ? id : '';
}

function collectOwners(
  entries: TextVariantEntry[],
  ownerKind: VariantOwnerKind,
  owners: readonly unknown[],
): void {
  for (const value of owners) {
    const owner = asRecord(value);
    if (owner === undefined) continue;
    const ownerId = ownerIdOf(owner);
    const label = OWNER_LABELS[ownerKind](ownerId);
    const specs = VARIANT_TEXT_FIELDS[ownerKind];
    for (const spec of specs) {
      collectField(entries, label, ownerId, ownerKind, spec, owner);
    }
  }
}

// A nested collection such as rooms[].scenery holds owners of a different kind
// than the record that declares them, so each element gets its own registry row
// and label.
function collectNestedOwners(
  entries: TextVariantEntry[],
  ownerKind: VariantOwnerKind,
  owners: readonly unknown[],
  key: string,
): void {
  for (const value of owners) {
    const nested = asRecord(value)?.[key];
    if (Array.isArray(nested)) collectOwners(entries, ownerKind, nested);
  }
}

// Total over malformed owner records: a non-record room, item or topic is
// skipped, a non-record holder is skipped, a plain string yields no entry,
// and a block yields its default followed by one entry per usable variant.
export function textVariantsOf(
  rooms: readonly unknown[],
  items: readonly unknown[],
  conversationTopics: readonly unknown[],
): readonly TextVariantEntry[] {
  const entries: TextVariantEntry[] = [];
  collectOwners(entries, 'room', rooms);
  collectNestedOwners(entries, 'scenery', rooms, 'scenery');
  collectOwners(entries, 'item', items);
  collectOwners(entries, 'topic', conversationTopics);
  return entries;
}

// Runs the shared condition checker over variant entries only, keeping the
// owner identity structured so each caller can render its own finding form
// from the one message owner.
export function variantConditionProblems(
  rooms: readonly unknown[],
  items: readonly unknown[],
  conversationTopics: readonly unknown[],
  targets: ConditionTargets,
): readonly VariantConditionProblem[] {
  const found: VariantConditionProblem[] = [];
  for (const entry of textVariantsOf(rooms, items, conversationTopics)) {
    if (entry.kind !== 'variant') continue;
    const label = `${entry.owner} ${entry.field}`;
    for (const message of conditionProblems(entry.when, targets, label)) {
      found.push({
        message,
        ownerId: entry.ownerId,
        ownerKind: entry.ownerKind,
      });
    }
  }
  return found;
}

function isDeepEqual(left: unknown, right: unknown): boolean {
  if (Object.is(left, right)) return true;
  if (Array.isArray(left) || Array.isArray(right)) {
    return (
      Array.isArray(left) &&
      Array.isArray(right) &&
      left.length === right.length &&
      left.every((value, index) => isDeepEqual(value, right[index]))
    );
  }
  const leftRecord = asRecord(left);
  const rightRecord = asRecord(right);
  if (leftRecord === undefined || rightRecord === undefined) return false;
  const leftKeys = Object.keys(leftRecord);
  const rightKeys = Object.keys(rightRecord);
  return (
    leftKeys.length === rightKeys.length &&
    leftKeys.every(
      (key) =>
        Object.hasOwn(rightRecord, key) &&
        isDeepEqual(leftRecord[key], rightRecord[key]),
    )
  );
}

function blankTextProblems(
  entries: readonly TextVariantEntry[],
): readonly string[] {
  const problems: string[] = [];
  for (const entry of entries) {
    if (entry.text.trim().length === 0) {
      problems.push(
        entry.kind === 'default'
          ? `${entry.owner} ${entry.field} default text is blank`
          : `${entry.owner} ${entry.field} variant text is blank`,
      );
    }
  }
  return problems;
}

function descriptionSelfVisitProblems(
  entries: readonly TextVariantEntry[],
): readonly string[] {
  const problems: string[] = [];
  for (const entry of entries) {
    if (
      entry.kind !== 'variant' ||
      entry.ownerKind !== 'room' ||
      entry.field !== 'description'
    ) {
      continue;
    }
    problems.push(
      ...selfVisitProblems(
        entry.when,
        entry.ownerId,
        `${entry.owner} ${entry.field}`,
      ),
    );
  }
  return problems;
}

function variantGroups(
  entries: readonly TextVariantEntry[],
): readonly (readonly VariantEntry[])[] {
  const groups = new Map<string, VariantEntry[]>();
  for (const entry of entries) {
    if (entry.kind !== 'variant') continue;
    const key = `${entry.owner}\0${entry.field}`;
    const group = groups.get(key);
    if (group === undefined) {
      groups.set(key, [entry]);
    } else {
      group.push(entry);
    }
  }
  return groups.values().toArray();
}

function groupConditionProblems(
  group: readonly VariantEntry[],
): readonly string[] {
  const problems: string[] = [];
  for (let index = 0; index < group.length; index += 1) {
    const later = group[index];
    if (later === undefined) continue;
    const earlier = group.slice(0, index);
    const label = `${later.owner} ${later.field}`;
    if (earlier.some((candidate) => isDeepEqual(candidate.when, later.when))) {
      problems.push(`${label} has a duplicate variant condition`);
      continue;
    }
    if (earlier.some((candidate) => doesEntail(later.when, candidate.when))) {
      problems.push(`${label} variant is shadowed by an earlier variant`);
    }
  }
  return problems;
}

// D2: scenery variants must be pairwise exclusive, so at most one can match
// any flag state. A duplicate or a later variant shadowed by an earlier one is
// already reported above, so it is skipped here and one mistake yields one
// finding. An earlier variant that entails a later one is not skipped: nothing
// else reports it, and the pair can still both match.
function groupExclusivityProblems(
  group: readonly VariantEntry[],
): readonly string[] {
  if (group[0]?.ownerKind !== 'scenery') return [];
  const problems: string[] = [];
  for (let index = 0; index < group.length; index += 1) {
    for (let other = index + 1; other < group.length; other += 1) {
      const left = group[index];
      const right = group[other];
      if (
        left === undefined ||
        right === undefined ||
        isExclusive(left.when, right.when) ||
        isDeepEqual(left.when, right.when) ||
        doesEntail(right.when, left.when)
      ) {
        continue;
      }
      problems.push(
        `${left.owner} ${left.field} variants are not exclusive: at most one variant may match any flag state`,
      );
    }
  }
  return problems;
}

// The single block-blankness, duplicate, shadowing and room-description
// self-visit owner. A plain string yields no entry, so the adapter's ''
// default is never re-checked here.
export function variantTextProblems(
  rooms: readonly unknown[],
  items: readonly unknown[],
  conversationTopics: readonly unknown[],
): readonly string[] {
  const entries = textVariantsOf(rooms, items, conversationTopics);
  return [
    ...blankTextProblems(entries),
    ...descriptionSelfVisitProblems(entries),
    ...variantGroups(entries).flatMap((group) => [
      ...groupConditionProblems(group),
      ...groupExclusivityProblems(group),
    ]),
  ];
}
