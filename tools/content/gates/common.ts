// Shared read-only helpers for the nine authoring gates (content-toolchain.md
// §4). Nothing here mutates a parsed card.

import type {
  Finding,
  ParsedCardSet,
  ValidationOptions,
} from '../contracts.ts';

export interface CardEntry {
  readonly path: string;
  readonly entry: string;
  readonly data: Record<string, unknown>;
}

export function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

export function asArray(value: unknown): readonly unknown[] {
  return Array.isArray(value) ? value : [];
}

export function asText(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

export function asNumber(value: unknown): number {
  return typeof value === 'number' ? value : NaN;
}

export function asObjectArray(
  value: unknown,
): readonly Record<string, unknown>[] {
  return asArray(value).flatMap((item) => {
    const record = asRecord(item);
    return record === undefined ? [] : [record];
  });
}

export function finding(
  path: string,
  entry: string,
  message: string,
  gate: string,
): Finding {
  return { path, entry, message, gate };
}

export function collection(
  cards: ParsedCardSet,
  key: string,
): readonly CardEntry[] {
  return cards.cards.flatMap((card) =>
    asObjectArray(card.data[key]).map((data) => ({
      path: card.path,
      entry: asText(data['id']) || key,
      data,
    })),
  );
}

export function entriesWith(
  cards: ParsedCardSet,
  ...keys: readonly string[]
): readonly CardEntry[] {
  return keys.flatMap((key) => collection(cards, key));
}

// An area is declared under `definition:` on a canonical area card. The
// `areas` collection is the earlier fixture spelling; both take the same gate
// path.
export function areaLikes(cards: ParsedCardSet): readonly CardEntry[] {
  const definitions = cards.cards
    .map((card) => {
      const data = asRecord(card.data['definition']);
      return data === undefined
        ? undefined
        : { path: card.path, entry: asText(data['id']), data };
    })
    .filter((entry): entry is CardEntry => entry !== undefined);
  return [...collection(cards, 'areas'), ...definitions];
}

function normaliseExit(exit: Record<string, unknown>): Record<string, unknown> {
  const targetRoomId = asText(exit['targetRoomId'] ?? exit['to']);
  return {
    ...Object.fromEntries(Object.entries(exit).filter(([key]) => key !== 'to')),
    targetRoomId,
  };
}

// Whole-graph checks apply to declared `areas` entries and to every area a
// world declares. A conforming multi-area card set lists all its members in
// `world.areaIds` and has no `areas` collection (content-toolchain.md §2), so
// the non-start members' definitions must be audited too, not just the area
// named by `startAreaId`. A definition fragment that declares no world and no
// `areas` collection is not yet a whole graph and stays out of the audit.
export function auditedAreaLikes(cards: ParsedCardSet): readonly CardEntry[] {
  const declared = new Set(
    collection(cards, 'areas').map((area) => asText(area.data['id'])),
  );
  const worlds = collection(cards, 'worlds');
  const starts = new Set(
    worlds.map((world) => asText(world.data['startAreaId'])),
  );
  const members = new Set(
    worlds.flatMap((world) => stringList(world.data['areaIds'])),
  );
  return areaLikes(cards).filter((area) => {
    const id = asText(area.data['id']);
    return declared.has(id) || starts.has(id) || members.has(id);
  });
}

// YAML authors `exits[*].to`; the canonical RoomDefinition/ExitDefinition uses
// `targetRoomId`. Normalise once at the adapter boundary so every gate and the
// emitted TypeScript see the same shape (content-toolchain.md §2, §5). The
// input cards are never mutated.
export function normalisedCards(cards: ParsedCardSet): ParsedCardSet {
  return {
    cards: cards.cards.map((card) => {
      const rooms = card.data['rooms'];
      if (!Array.isArray(rooms)) return card;
      return {
        path: card.path,
        data: {
          ...card.data,
          rooms: rooms.map((room: unknown) => {
            const data = asRecord(room);
            return data === undefined || !Array.isArray(data['exits'])
              ? room
              : {
                  ...data,
                  exits: asObjectArray(data['exits']).map((exit) =>
                    normaliseExit(exit),
                  ),
                };
          }),
        },
      };
    }),
  };
}

export function idsOf(entries: readonly CardEntry[]): ReadonlySet<string> {
  return new Set(
    entries
      .map((item) => asText(item.data['id']))
      .filter((id) => id.length > 0),
  );
}

export function authoringOf(
  data: Record<string, unknown>,
): Record<string, unknown> {
  return asRecord(data['authoring']) ?? {};
}

export function stringList(value: unknown): readonly string[] {
  return asArray(value)
    .map((item) =>
      typeof item === 'number' && Number.isFinite(item)
        ? String(item)
        : asText(item),
    )
    .filter((text) => text.length > 0);
}

export function coverageIds(options: ValidationOptions): readonly string[] {
  return (options.coverageTopicIds ?? []).filter((id) => id.length > 0);
}

// Topic IDs become known from the injected coverageTopicIds list or from a
// declared spec-topics card. With neither source there is no registry to check
// against, so reference checks are skipped rather than guessed.
export function knownTopicIds(
  cards: ParsedCardSet,
  options: ValidationOptions,
): ReadonlySet<string> {
  const declared = collection(cards, 'topics').map((item) =>
    asText(item.data['id']),
  );
  return new Set([...coverageIds(options), ...declared].filter(Boolean));
}

// Value mirror of the canonical direction union in architecture.md §7.
export const DIRECTIONS: ReadonlySet<string> = new Set([
  'north',
  'south',
  'east',
  'west',
  'up',
  'down',
  'in',
  'out',
]);

// Value mirror of the canonical Effect union in shared-rules.md §5.
export const EFFECT_KINDS: ReadonlySet<string> = new Set([
  'set-flag',
  'message',
  'change-lives',
  'complete-topic',
  'grant-item',
  'remove-item',
  'transfer-item',
  'move-player',
  'set-actor-state',
  'learn-topic',
  'enter-node',
  'exit-node',
  'set-puzzle-active',
  'set-puzzle-solved',
  'schedule',
  'start-quiz',
  'show-hint',
]);

export function effectList(value: unknown): readonly Record<string, unknown>[] {
  return asObjectArray(value);
}

export function allEffects(
  cards: ParsedCardSet,
): readonly Record<string, unknown>[] {
  const found: Record<string, unknown>[] = [];
  const seen = new Set<object>();
  const walk = (value: unknown): void => {
    if (Array.isArray(value)) {
      if (seen.has(value)) return;
      seen.add(value);
      for (const child of value) walk(child);
      return;
    }
    const record = asRecord(value);
    if (record === undefined || seen.has(record)) return;
    seen.add(record);
    if (EFFECT_KINDS.has(asText(record['kind']))) found.push(record);
    for (const child of Object.values(record)) walk(child);
  };
  for (const card of cards.cards) walk(card.data);
  return found;
}

// Authoring meaning checks for the generic `targetedUses` field. The schema
// keeps each effect kind verbatim, so an out-of-union kind can be named here.
// A row's target is a reference to an item declared in the same card set.
export function targetedUseFindings(cards: ParsedCardSet): readonly Finding[] {
  const items = collection(cards, 'items');
  const itemIds = idsOf(items);
  const found: Finding[] = [];
  for (const item of items) {
    const rows = asObjectArray(item.data['targetedUses']);
    for (const row of rows) {
      const targetId = asText(row['targetId']);
      if (targetId.length > 0 && !itemIds.has(targetId)) {
        found.push(
          finding(
            item.path,
            item.entry,
            `targetedUses target '${targetId}' names no item in the card set`,
            'content-ids',
          ),
        );
      }
      const effects = asObjectArray(row['effects']);
      for (const effect of effects) {
        const kind = asText(effect['kind']);
        if (!EFFECT_KINDS.has(kind)) {
          found.push(
            finding(
              item.path,
              item.entry,
              `unknown effect kind '${kind}' in targetedUses`,
              'content-ids',
            ),
          );
        }
      }
    }
  }
  return found;
}

// Row keys with no authoring meaning: `targetId` is never authored because
// the declaring item is the target, `flags` is not a card row field and
// `requires` has no defined gating yet (targeted-puts.md §2.1, §2.7).
const PUT_UNSUPPORTED_KEYS: readonly string[] = [
  'targetId',
  'flags',
  'requires',
];

// targeted-puts.md §2.4: destructive means the shorthand, an explicit removal
// of the put item, or a transfer away from the player.
function isPutDestructive(
  row: Record<string, unknown>,
  effects: readonly Record<string, unknown>[],
): boolean {
  if (row['destroysItem'] === true) return true;
  const putItemId = asText(row['itemId']);
  return effects.some((effect) => {
    const kind = asText(effect['kind']);
    return kind === 'remove-item'
      ? putItemId.length > 0 && asText(effect['itemId']) === putItemId
      : kind === 'transfer-item' &&
          putItemId.length > 0 &&
          asText(effect['itemId']) === putItemId &&
          asText(effect['fromOwnerId']) === 'player' &&
          asText(effect['toOwnerId']) !== 'player';
  });
}

// §2.6: a positive `change-lives` or a `grant-item` makes a row a reward.
function isPutReward(effects: readonly Record<string, unknown>[]): boolean {
  return effects.some((effect) => {
    const kind = asText(effect['kind']);
    return (
      kind === 'grant-item' ||
      (kind === 'change-lives' && asNumber(effect['delta']) > 0)
    );
  });
}

// §2.3: at most one of text, speaksItemText, speaksTargetText or a message
// effect. Any number of message effects still counts as one source.
function putReplySources(
  row: Record<string, unknown>,
  effects: readonly Record<string, unknown>[],
): number {
  const sources = [
    asText(row['text']).length > 0,
    row['speaksItemText'] === true,
    row['speaksTargetText'] === true,
    effects.some((effect) => asText(effect['kind']) === 'message'),
  ];
  return sources.filter(Boolean).length;
}

// Reference and key checks for one put row: unsupported row keys, cross-card
// item and room references, and the self-reference rule.
function putReferenceFindings(
  item: CardEntry,
  row: Record<string, unknown>,
  itemIds: ReadonlySet<string>,
  roomIds: ReadonlySet<string>,
): readonly Finding[] {
  const found: Finding[] = [];
  const push = (message: string): void => {
    found.push(finding(item.path, item.entry, message, 'content-ids'));
  };
  for (const key of PUT_UNSUPPORTED_KEYS) {
    if (Object.hasOwn(row, key)) {
      push(`targetedPuts row carries unsupported key '${key}'`);
    }
  }
  const putItemId = asText(row['itemId']);
  const roomId = asText(row['roomId']);
  if (putItemId.length > 0 && !itemIds.has(putItemId)) {
    push(`targetedPuts itemId '${putItemId}' names no item in the card set`);
  }
  if (roomId.length > 0 && !roomIds.has(roomId)) {
    push(`targetedPuts roomId '${roomId}' names no room in the card set`);
  }
  const declaringId = asText(item.data['id']);
  if (putItemId === declaringId && putItemId.length > 0) {
    push(
      `targetedPuts row on '${declaringId}' names its declaring item as itemId`,
    );
  }
  return found;
}

// Effect-kind, reply-source and reward checks for one put row (targeted-puts.md
// §2.3, §2.4, §2.6).
function putMeaningFindings(
  item: CardEntry,
  row: Record<string, unknown>,
  effects: readonly Record<string, unknown>[],
): readonly Finding[] {
  const found: Finding[] = [];
  const push = (message: string): void => {
    found.push(finding(item.path, item.entry, message, 'content-ids'));
  };
  for (const effect of effects) {
    const kind = asText(effect['kind']);
    if (!EFFECT_KINDS.has(kind)) {
      push(`unknown effect kind '${kind}' in targetedPuts`);
    }
  }
  if (putReplySources(row, effects) > 1) {
    push(
      'targetedPuts row has more than one reply source: use at most one of text, speaksItemText, speaksTargetText or a message effect',
    );
  }
  if (!isPutReward(effects)) return found;
  const putItemId = asText(row['itemId']);
  const isDestructive = isPutDestructive(row, effects);
  const grants = effects.filter(
    (effect) => asText(effect['kind']) === 'grant-item',
  );
  if (putItemId.length === 0 && grants.length > 0) {
    // §2.6: a wildcard row may not grant at all because the put item is
    // unknown; the destructive rule still applies to the same row.
    push(
      isDestructive
        ? 'a wildcard targetedPuts reward row may not carry grant-item: the put item is unknown'
        : 'a wildcard targetedPuts reward row may not carry grant-item, and a reward row must be destructive',
    );
    return found;
  }
  if (!isDestructive) {
    push(
      'targetedPuts reward row with a positive change-lives or grant-item effect must be destructive',
    );
    return found;
  }
  if (
    putItemId.length > 0 &&
    grants.some((grant) => asText(grant['itemId']) === putItemId)
  ) {
    push(`targetedPuts reward row grants back the put item '${putItemId}'`);
  }
  if (
    putItemId.length > 0 &&
    effects.some(
      (effect) =>
        asText(effect['kind']) === 'transfer-item' &&
        asText(effect['itemId']) === putItemId &&
        asText(effect['toOwnerId']) === 'player',
    )
  ) {
    push(
      `targetedPuts reward row ends with the put item '${putItemId}' in the player's inventory`,
    );
  }
  return found;
}

// The item-card lock fields (unified-locking §2.2/§2.3; application-and-ui.md
// §3.2). They are legal only on `items` entries.
const LOCK_FIELDS = ['fixture', 'lockable', 'locked', 'unlockedBy'] as const;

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
  return LOCK_FIELDS.filter((field) => Object.hasOwn(record, field)).map(
    (field) =>
      finding(
        path,
        entry,
        `lock field '${field}' on non-item entry '${entry}'; lock fields belong on item cards`,
        'content-ids',
      ),
  );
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

// Authoring meaning checks for the generic `targetedPuts` field, mirroring
// targetedUseFindings. Rows are declared on the target item and `itemId` names
// the put item, so the declaring item is the target and target existence is
// inherent (targeted-puts.md §2.1). Item and room references may cross cards.
export function targetedPutFindings(cards: ParsedCardSet): readonly Finding[] {
  const items = collection(cards, 'items');
  const itemIds = idsOf(items);
  const roomIds = idsOf(collection(cards, 'rooms'));
  const found: Finding[] = [];
  // §2.2: the normalised key is (itemId | wildcard, target, roomId); one
  // finding per repeated key, and a specific row and a wildcard row coexist.
  const seenKeys = new Set<string>();
  const reportedKeys = new Set<string>();
  for (const item of items) {
    const declaringId = asText(item.data['id']);
    const rows = asObjectArray(item.data['targetedPuts']);
    for (const row of rows) {
      found.push(...putReferenceFindings(item, row, itemIds, roomIds));
      const putItemId = asText(row['itemId']);
      const roomId = asText(row['roomId']);
      const key = `${putItemId.length > 0 ? putItemId : '*'}|${declaringId}|${roomId}`;
      if (seenKeys.has(key) && !reportedKeys.has(key)) {
        reportedKeys.add(key);
        found.push(
          finding(
            item.path,
            item.entry,
            `duplicate targetedPuts row: item '${putItemId.length > 0 ? putItemId : '*'}' on '${declaringId}' in room '${roomId}'`,
            'content-ids',
          ),
        );
      }
      seenKeys.add(key);
      found.push(
        ...putMeaningFindings(item, row, asObjectArray(row['effects'])),
      );
    }
  }
  return found;
}
