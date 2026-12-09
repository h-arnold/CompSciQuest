// Lock-field gate: item lock fields, `unlockedBy` references, duplicates and
// the bare unlock nudge, plus lock fields on non-item entries
// (unified-locking §2.2/§2.3/§3/§4; application-and-ui.md §3.2;
// content-toolchain.md §4).

import type { Finding, ParsedCardSet } from '../contracts.ts';
import {
  asArray,
  asRecord,
  asText,
  collection,
  finding,
  idsOf,
  type CardEntry,
} from './common.ts';

// The item-card lock fields (unified-locking §2.2/§2.3; application-and-ui.md
// §3.2). They are legal only on `items` entries.
const LOCK_FIELDS = ['fixture', 'lockable', 'locked', 'unlockedBy'] as const;

// §3.2/§5.1: the bare-unlock nudge is a non-blank plain string and only an item
// that declares `unlockedBy` may carry it (content-toolchain.md §4).
function unlockNudgeFindings(item: CardEntry): readonly Finding[] {
  if (!Object.hasOwn(item.data, 'unlockNudge')) return [];
  const declaringId = asText(item.data['id']);
  const found: Finding[] = [];
  const push = (message: string): void => {
    found.push(finding(item.path, item.entry, message, 'content-ids'));
  };
  if (asText(item.data['unlockNudge']).trim().length === 0) {
    push(`unlockNudge on '${declaringId}' must be a non-blank string`);
  }
  if (!Object.hasOwn(item.data, 'unlockedBy')) {
    push(`unlockNudge on '${declaringId}' requires unlockedBy`);
  }
  return found;
}

function itemLockEntryFindings(
  item: CardEntry,
  itemIds: ReadonlySet<string>,
  items: readonly CardEntry[],
): readonly Finding[] {
  const found: Finding[] = [];
  const declaringId = asText(item.data['id']);
  const push = (message: string): void => {
    found.push(finding(item.path, item.entry, message, 'content-ids'));
  };
  // §2.2: the removed row list is not silently ignored; it points at the
  // replacement field.
  if (Object.hasOwn(item.data, 'unlockKeys')) {
    push(`unlockKeys is no longer supported; use unlockedBy instead`);
  }
  // §3: every key is a non-empty ID naming a declared item other than the
  // declaring lock; a repeated ID is one finding, not one per entry.
  const keys = asArray(item.data['unlockedBy']);
  const seenKeys = new Set<string>();
  const reportedKeys = new Set<string>();
  for (const key of keys) {
    const keyId = asText(key);
    if (keyId.length === 0) {
      push(`unlockedBy entry on '${declaringId}' must be a non-empty item ID`);
      continue;
    }
    if (!itemIds.has(keyId)) {
      push(`unlockedBy entry '${keyId}' names no item in the card set`);
    }
    if (keyId === declaringId) {
      push(`unlockedBy on '${declaringId}' names its declaring item`);
    }
    if (seenKeys.has(keyId) && !reportedKeys.has(keyId)) {
      reportedKeys.add(keyId);
      push(`duplicate unlockedBy entry '${keyId}' on '${declaringId}'`);
    }
    seenKeys.add(keyId);
  }
  // §3.2/§5.1: nudge blankness and its `unlockedBy` scope.
  found.push(...unlockNudgeFindings(item));
  // §4: an item that declares lock state, or is a non-portable owner of
  // authored contents, must say which fixture it is. One finding per item.
  const hasLockField = LOCK_FIELDS.some(
    (field) => field !== 'fixture' && Object.hasOwn(item.data, field),
  );
  const hasOwnedContents = items.some(
    (other) =>
      asText(other.data['initialRoom']) === declaringId &&
      asText(other.data['id']) !== declaringId,
  );
  if (
    item.data['fixture'] === undefined &&
    (hasLockField || (hasOwnedContents && item.data['portable'] === false))
  ) {
    push(
      `item '${declaringId}' declares lock state or owns contents but has no fixture; declare fixture: door or container`,
    );
  }
  return found;
}

function nonItemLockFindings(
  record: Record<string, unknown>,
  path: string,
  entry: string,
): readonly Finding[] {
  const found = LOCK_FIELDS.filter((field) => Object.hasOwn(record, field)).map(
    (field) =>
      finding(
        path,
        entry,
        `lock field '${field}' on non-item entry '${entry}'; lock fields belong on item cards`,
        'content-ids',
      ),
  );
  // §3.2/§5.1: the bare-unlock nudge is item-only too, and only an item that
  // declares `unlockedBy` may carry it.
  if (Object.hasOwn(record, 'unlockNudge')) {
    found.push(
      finding(
        path,
        entry,
        `unlockNudge on non-item entry '${entry}'; unlockNudge belongs on an item card that declares unlockedBy`,
        'content-ids',
      ),
    );
  }
  return found;
}

// §2.3: scenery and every other non-item entry stay out of the lock system.
// The walk reaches the card record, its `definition:` and one level of
// collection entries, skipping `authoring:` blocks and the `items` collection.
function lockFieldEntryFindings(cards: ParsedCardSet): readonly Finding[] {
  const found: Finding[] = [];
  for (const card of cards.cards) {
    found.push(
      ...nonItemLockFindings(
        card.data,
        card.path,
        asText(card.data['kind']) || card.path,
      ),
    );
    const definition = asRecord(card.data['definition']);
    if (definition !== undefined) {
      found.push(
        ...nonItemLockFindings(
          definition,
          card.path,
          asText(definition['id']) || 'definition',
        ),
      );
    }
    for (const [key, value] of Object.entries(card.data)) {
      if (key === 'authoring' || key === 'items' || !Array.isArray(value)) {
        continue;
      }
      for (const candidate of value) {
        const record = asRecord(candidate);
        if (record === undefined) continue;
        found.push(
          ...nonItemLockFindings(
            record,
            card.path,
            asText(record['id']) || key,
          ),
        );
      }
    }
  }
  return found;
}

// Lock-field gate: the stale `unlockKeys` rename, `unlockedBy` references and
// duplicates, a fixture-less lock declaration and lock fields on non-items
// (unified-locking §2.2/§2.3/§3/§4; content-toolchain.md §4).
export function lockFieldFindings(cards: ParsedCardSet): readonly Finding[] {
  const items = collection(cards, 'items');
  const itemIds = idsOf(items);
  return [
    ...items.flatMap((item) => itemLockEntryFindings(item, itemIds, items)),
    ...lockFieldEntryFindings(cards),
  ];
}
