// Boot-time variant-text semantics from conditional-text.md §Validation.
// textVariantsOf() is the one enumerator over every covered room and item
// text field; variantTextProblems() is the only owner of block blankness and
// also owns duplicate and shadowed variants plus the room-description
// self-visit rule. Condition references are checked separately through
// conditionProblems() in src/core/rules/ConditionValidation.ts.
import type { Condition } from '../core/rules/Condition';
import {
  conditionProblems,
  type ConditionTargets,
} from '../core/rules/ConditionValidation.ts';
import { doesEntail } from '../core/rules/ConditionEntailment.ts';
import { variantsOf } from './ConditionalText.ts';
import { selfVisitProblems } from './SelfVisit.ts';

export type TextVariantEntry =
  | {
      readonly owner: string;
      readonly ownerId: string;
      readonly ownerKind: 'room' | 'item';
      readonly field: string;
      readonly kind: 'default';
      readonly text: string;
    }
  | {
      readonly owner: string;
      readonly ownerId: string;
      readonly ownerKind: 'room' | 'item';
      readonly field: string;
      readonly kind: 'variant';
      readonly when: Condition;
      readonly text: string;
    };

// One condition defect found in a variant, with its owning room or item so
// the content-ids gate can name the owning card and entry.
export interface VariantConditionProblem {
  readonly message: string;
  readonly ownerId: string;
  readonly ownerKind: 'room' | 'item';
}

type VariantEntry = Extract<TextVariantEntry, { readonly kind: 'variant' }>;

function asRecord(
  value: unknown,
): Readonly<Record<string, unknown>> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Readonly<Record<string, unknown>>)
    : undefined;
}

function collectField(
  entries: TextVariantEntry[],
  owner: string,
  ownerId: string,
  ownerKind: 'room' | 'item',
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

function ownerIdOf(record: Readonly<Record<string, unknown>>): string {
  const id: unknown = record['id'];
  return typeof id === 'string' ? id : '';
}

// Total over malformed room and item records: a non-record room, item,
// useText or interactionText is skipped, a plain string yields no entry,
// and a block yields its default followed by one entry per usable variant.
export function textVariantsOf(
  rooms: readonly unknown[],
  items: readonly unknown[],
): readonly TextVariantEntry[] {
  const entries: TextVariantEntry[] = [];
  for (const roomValue of rooms) {
    const room = asRecord(roomValue);
    if (room === undefined) continue;
    const roomId = ownerIdOf(room);
    collectField(
      entries,
      `Room '${roomId}'`,
      roomId,
      'room',
      'description',
      room['description'],
    );
  }
  for (const itemValue of items) {
    const item = asRecord(itemValue);
    if (item === undefined) continue;
    const itemId = ownerIdOf(item);
    const owner = `Item '${itemId}'`;
    collectField(
      entries,
      owner,
      itemId,
      'item',
      'description',
      item['description'],
    );
    collectField(
      entries,
      owner,
      itemId,
      'item',
      'refusalText',
      item['refusalText'],
    );
    collectField(
      entries,
      owner,
      itemId,
      'item',
      'unlockText',
      item['unlockText'],
    );
    for (const holderKey of ['useText', 'interactionText'] as const) {
      const holder = asRecord(item[holderKey]);
      if (holder === undefined) continue;
      collectField(
        entries,
        owner,
        itemId,
        'item',
        `${holderKey}.success`,
        holder['success'],
      );
      collectField(
        entries,
        owner,
        itemId,
        'item',
        `${holderKey}.blocked`,
        holder['blocked'],
      );
    }
  }
  return entries;
}

// Runs the shared condition checker over variant entries only, keeping the
// owner identity structured so each caller can render its own finding form
// from the one message owner.
export function variantConditionProblems(
  rooms: readonly unknown[],
  items: readonly unknown[],
  targets: ConditionTargets,
): readonly VariantConditionProblem[] {
  const found: VariantConditionProblem[] = [];
  for (const entry of textVariantsOf(rooms, items)) {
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

// The single block-blankness, duplicate, shadowing and room-description
// self-visit owner. A plain string yields no entry, so the adapter's ''
// default is never re-checked here.
export function variantTextProblems(
  rooms: readonly unknown[],
  items: readonly unknown[],
): readonly string[] {
  const entries = textVariantsOf(rooms, items);
  return [
    ...blankTextProblems(entries),
    ...descriptionSelfVisitProblems(entries),
    ...variantGroups(entries).flatMap((group) => groupConditionProblems(group)),
  ];
}
