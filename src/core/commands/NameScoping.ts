// One owner for alias scope parsing, the scoped name index, tiered resolution
// and the scope-aware alias identity rule (scoped-names-and-variants.md §3, §6).
// Core reads the DTO types from src/content/NameScope.ts type-only; no game
// element re-implements a tier or an alias rule.
import type { ConditionalText } from '../../content/ConditionalText';
import type { ContentBundle } from '../../content/ContentBundle';
import type { NameScope, ScopedAlias } from '../../content/NameScope';
import type { RoomDefinition } from '../../content/RoomDefinition';
import type { SceneryDefinition } from '../../content/SceneryDefinition';
import { areaPairForRoom } from '../AreaProgress.ts';
import type { GameState } from '../GameState';
import { itemVisibility } from './ItemVisibility.ts';
import {
  type NameCandidate,
  type NameKind,
  hasLeadingArticle,
  isEquivalentName,
  resolveNameDetailed,
} from './NameMatching.ts';
import { SCENERY, type LegacySceneryEntry } from './Scenery.ts';

const WORLD_SCOPE: NameScope = { kind: 'world' };
const AREA_SCOPE: NameScope = { kind: 'area' };

function roomScope(roomIds: readonly string[]): NameScope {
  return { kind: 'room', roomIds };
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

// Room IDs in declaration order, de-duplicated so set identity never depends
// on repetition or order.
function uniqueRoomIds(values: readonly unknown[]): readonly string[] {
  const ids = values.filter(
    (value): value is string => typeof value === 'string',
  );
  return [...new Set(ids)];
}

// The one alias parser, shared by the adapter, the index build and the gates.
// It reads an already-parsed card value, never YAML text; a scope may already
// be the canonical DTO (runtime bundles and test fixtures) or an authored
// shorthand (string, room-ID list).
function scopeFrom(value: unknown): NameScope | undefined {
  if (typeof value === 'string') {
    if (value === 'world') return WORLD_SCOPE;
    if (value === 'area') return AREA_SCOPE;
    return roomScope([value]);
  }
  if (Array.isArray(value)) return roomScope(uniqueRoomIds(value));
  const record = asRecord(value);
  switch (record?.['kind']) {
    case 'world': {
      return WORLD_SCOPE;
    }
    case 'area': {
      return AREA_SCOPE;
    }
    case 'room': {
      const roomIds = record['roomIds'];
      return roomScope(Array.isArray(roomIds) ? uniqueRoomIds(roomIds) : []);
    }
    default: {
      return undefined;
    }
  }
}

export function parseAliasEntry(
  entry: unknown,
  defaultScope: NameScope,
): ScopedAlias {
  if (typeof entry === 'string') return { name: entry, scope: defaultScope };
  const record = asRecord(entry);
  const name = record?.['name'];
  if (record === undefined || typeof name !== 'string') {
    throw new TypeError(
      'An alias entry must be a string or an object with a string name.',
    );
  }
  const scope = record['scope'];
  if (scope === undefined) return { name, scope: defaultScope };
  const parsed = scopeFrom(scope);
  if (parsed === undefined) {
    throw new TypeError(`Alias '${name}' has an invalid scope.`);
  }
  return { name, scope: parsed };
}

// The three name tiers around one room. World and area are omitted when the
// room is not declared in an area, so callers never read an invented value.
export interface LocationTiers {
  readonly roomId: string;
  readonly worldId?: string;
  readonly areaId?: string;
}

// Thin composition over the canonical room-to-(worldId, areaId) owner in
// AreaProgress.ts. Runtime reads state.player.position; this serves the index
// build and the gates, so the two sources cannot drift (plan §3.2).
export function locationTiers(
  bundle: ContentBundle,
  roomId: string,
): LocationTiers {
  const pair = areaPairForRoom(bundle, roomId);
  return {
    roomId,
    ...(pair !== undefined && { worldId: pair.worldId, areaId: pair.areaId }),
  };
}

export type TierName = 'room' | 'area' | 'world';

interface IndexedName {
  readonly name: string;
  readonly scope: NameScope;
}

interface IndexedOwner {
  readonly id: string;
  readonly kind: NameKind;
  // Which availability filter applies to this owner (plan §3.3).
  readonly ownerKind: 'item' | 'actor' | 'scenery';
  readonly names: readonly IndexedName[];
  // The area that declares an item or actor, used by `area` scope.
  readonly areaId?: string;
  // The room that owns a scenery entry, used by the scenery filter.
  readonly roomId?: string;
  // Card scenery and the transitional code table are both indexed; a card
  // entry is the canonical owner of an ID.
  readonly scenery?: SceneryDefinition;
  readonly legacyScenery?: LegacySceneryEntry;
}

// Opaque to callers: only this module's functions read it. `visibleItems`
// closes over the same bundle because candidatesInTier receives no bundle and
// item visibility needs the full catalogue (containers reveal their contents).
export interface NameIndex {
  readonly owners: readonly IndexedOwner[];
  readonly visibleItems: (state: GameState) => ReadonlySet<string>;
}

function scopedNames(
  value: unknown,
  defaultScope: NameScope,
): readonly IndexedName[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    if (typeof entry !== 'string' && asRecord(entry) === undefined) return [];
    const alias = parseAliasEntry(entry, defaultScope);
    return { name: alias.name, scope: alias.scope };
  });
}

// Card scenery is canonical room data now (plan §5), so the index reads the
// typed field directly.
function roomSceneryOf(room: RoomDefinition): readonly SceneryDefinition[] {
  return room.scenery ?? [];
}

// One pass over items, actors and room scenery into owners carrying scoped
// names and the owner data each tier filter needs.
export function buildNameIndex(bundle: ContentBundle): NameIndex {
  const owners: IndexedOwner[] = Array.from(bundle.items.all, (item) => ({
    id: item.id,
    kind: 'object',
    ownerKind: 'item',
    names: [
      { name: item.name, scope: WORLD_SCOPE },
      ...scopedNames(item.aliases, WORLD_SCOPE),
    ],
    ...(item.areaId !== undefined && { areaId: item.areaId }),
  }));
  for (const actor of bundle.actors.all) {
    owners.push({
      id: actor.id,
      kind: 'object',
      ownerKind: 'actor',
      names: scopedNames(actor.aliases, WORLD_SCOPE),
      ...(actor.areaId !== undefined && { areaId: actor.areaId }),
    });
  }
  const cardSceneryIds = new Set<string>();
  for (const room of bundle.rooms.all) {
    for (const entry of roomSceneryOf(room)) {
      cardSceneryIds.add(entry.id);
      owners.push({
        id: entry.id,
        kind: 'scenery',
        ownerKind: 'scenery',
        names: scopedNames(entry.aliases, roomScope([room.id])),
        roomId: room.id,
        scenery: entry,
      });
    }
  }
  // The transitional table stays readable until the content migration deletes
  // it; a card entry with the same ID wins, so one ID has one owner (RS-03).
  for (const entry of SCENERY) {
    if (cardSceneryIds.has(entry.id)) continue;
    owners.push({
      id: entry.id,
      kind: 'scenery',
      ownerKind: 'scenery',
      names: scopedNames(entry.aliases, roomScope([entry.roomId])),
      roomId: entry.roomId,
      legacyScenery: entry,
    });
  }
  return {
    owners,
    visibleItems: (state) => itemVisibility.visibleInRoom(state, bundle),
  };
}

// The scenery a room offers, read from the one index. InteractionRules uses
// this for candidates, visibility, descriptions and display names, so the card
// field and the transitional SCENERY table have a single reader.
export interface SceneryOwner {
  readonly id: string;
  readonly aliases: readonly ScopedAlias[];
  // The card description, selected through selectText at read time.
  readonly description?: ConditionalText;
  // The transitional code-table entry, until the content migration deletes it.
  readonly legacyEntry?: LegacySceneryEntry;
}

export function sceneryOwnersIn(
  index: NameIndex,
  roomId: string,
): readonly SceneryOwner[] {
  return index.owners.flatMap((owner) => {
    if (owner.ownerKind !== 'scenery' || owner.roomId !== roomId) return [];
    return {
      id: owner.id,
      aliases: owner.names,
      ...(owner.scenery !== undefined && {
        description: owner.scenery.description,
      }),
      ...(owner.legacyScenery !== undefined && {
        legacyEntry: owner.legacyScenery,
      }),
    };
  });
}

function isScopeInTier(
  scope: NameScope,
  tier: TierName,
  tiers: LocationTiers,
  areaId: string | undefined,
): boolean {
  switch (scope.kind) {
    case 'world': {
      return tier === 'world';
    }
    case 'area': {
      return tier === 'area' && areaId !== undefined && areaId === tiers.areaId;
    }
    case 'room': {
      return tier === 'room' && scope.roomIds.includes(tiers.roomId);
    }
  }
}

// Today's availability filters, kept in every tier (user decision 2026-12-08):
// items visible in the current room, actors seeded in state.npcs, scenery of
// the current room. A scoped name never resolves to an unreachable entity.
function isAvailable(
  owner: IndexedOwner,
  tiers: LocationTiers,
  state: GameState,
  visibleItems: ReadonlySet<string>,
): boolean {
  switch (owner.ownerKind) {
    case 'item': {
      return visibleItems.has(owner.id);
    }
    case 'actor': {
      return state.npcs[owner.id] !== undefined;
    }
    case 'scenery': {
      return owner.roomId === tiers.roomId;
    }
  }
}

// Ordinary NameCandidate list for one tier, with only that tier's names. The
// eight-phase table then applies unchanged inside the tier.
export function candidatesInTier(
  index: NameIndex,
  tiers: LocationTiers,
  tier: TierName,
  state: GameState,
): readonly NameCandidate[] {
  const visibleItems = index.visibleItems(state);
  return index.owners.flatMap((owner) => {
    if (!isAvailable(owner, tiers, state, visibleItems)) return [];
    const names = owner.names
      .filter((entry) => isScopeInTier(entry.scope, tier, tiers, owner.areaId))
      .map((entry) => entry.name);
    return names.length === 0 ? [] : { id: owner.id, kind: owner.kind, names };
  });
}

// Room, then area, then world. An empty tier falls through; an ambiguous tier
// resolves nothing and never falls through to a weaker tier (plan §3.3).
const TIER_ORDER: readonly TierName[] = ['room', 'area', 'world'];

// The runtime tiers are the live position, kept in sync by MovePlayerEffect
// through areaPairForRoom (plan §3.2). locationTiers serves the index build and
// the gates, so a crafted or imported save resolves by its stored position.
export function resolveScopedName(
  phrase: string,
  index: NameIndex,
  state: GameState,
): string | undefined {
  const { position } = state.player;
  const tiers: LocationTiers = {
    roomId: position.roomId,
    worldId: position.worldId,
    areaId: position.areaId,
  };
  for (const tier of TIER_ORDER) {
    const resolution = resolveNameDetailed(
      phrase,
      candidatesInTier(index, tiers, tier, state),
    );
    if (resolution.kind === 'winner') return resolution.id;
    if (resolution.kind === 'ambiguous') return undefined;
  }
  return undefined;
}

// One alias entry as the identity rule sees it. Production entries are the
// canonical ScopedAlias; the legacy string form is still read as a world-scope
// alias for fixtures that have not migrated yet.
export type AliasEntry = string | ScopedAlias;

export interface AliasOwner {
  // The declaring entity ID, used to locate the entry in a message.
  readonly id: string;
  readonly aliases: readonly AliasEntry[];
  // The declaring area, needed to give `area` scope its identity.
  readonly areaId?: string;
}

export interface ScopedAliasProblem {
  readonly message: string;
  // Index into the owners array, so a gate can attach the declaring card path.
  readonly ownerIndex: number;
  // The alias entry the message is about.
  readonly name: string;
  // Absent means error, mirroring Finding.level in the toolchain contracts.
  readonly level?: 'error' | 'warning';
}

interface CanonicalAlias {
  readonly alias: ScopedAlias;
  readonly ownerIndex: number;
  readonly scopeKey: string;
}

// Scope identity is set equality after de-duplication: the order or repetition
// of room IDs never splits one scope into two.
function scopeKey(scope: NameScope, areaId = ''): string {
  switch (scope.kind) {
    case 'world': {
      return 'world';
    }
    case 'area': {
      return `area:${areaId}`;
    }
    case 'room': {
      const roomIds = [...new Set(scope.roomIds)].toSorted((a, b) =>
        a.localeCompare(b),
      );
      return `room:${roomIds.join(' ')}`;
    }
  }
}

function canonicalAliases(
  owners: readonly AliasOwner[],
): readonly CanonicalAlias[] {
  return owners.flatMap((owner, ownerIndex) =>
    owner.aliases.map((entry) => {
      const alias = parseAliasEntry(entry, WORLD_SCOPE);
      return {
        alias,
        ownerIndex,
        scopeKey: scopeKey(alias.scope, owner.areaId),
      };
    }),
  );
}

function problemOf(
  entry: CanonicalAlias,
  message: string,
  level?: 'error' | 'warning',
): ScopedAliasProblem {
  return {
    message,
    ownerIndex: entry.ownerIndex,
    name: entry.alias.name,
    ...(level !== undefined && { level }),
  };
}

// World-scope names stay globally unique, a same-owner same-scope exact repeat
// fails, and equivalence is checked within one scope only. Cross-scope repeats
// are allowed, so one name may live in two rooms or two areas (plan §6). A room
// scope must name declared rooms, and a scoped name equivalent to a world-scope
// name is allowed but warned once per pair (D3).
export function scopedAliasProblems(
  owners: readonly AliasOwner[],
  roomIds: ReadonlySet<string>,
): readonly ScopedAliasProblem[] {
  const aliases = canonicalAliases(owners);
  const groups = Map.groupBy(aliases, (entry) => entry.scopeKey);

  // An undeclared room makes the scope unresolvable. The message names the
  // declaring entity so the problem is attributable to one card entry.
  const roomProblems = aliases.flatMap((entry) => {
    if (entry.alias.scope.kind !== 'room') return [];
    const undeclared = [
      ...new Set(
        entry.alias.scope.roomIds.filter((roomId) => !roomIds.has(roomId)),
      ),
    ];
    return undeclared.length === 0
      ? []
      : [
          problemOf(
            entry,
            `Object or NPC '${owners[entry.ownerIndex]?.id ?? ''}' is scoped to undeclared room(s) '${undeclared.join("', '")}'`,
          ),
        ];
  });

  // One warning per (alias entry, shadowed world-scope name) pair; the room
  // count of the scope never multiplies the pair.
  const worldNames = new Set(
    aliases
      .filter((entry) => entry.alias.scope.kind === 'world')
      .map((entry) => entry.alias.name),
  );
  const shadowProblems = aliases.flatMap((entry) =>
    entry.alias.scope.kind === 'world'
      ? []
      : [...worldNames]
          .filter((worldName) => isEquivalentName(entry.alias.name, worldName))
          .map((worldName) =>
            problemOf(
              entry,
              `Scoped alias '${entry.alias.name}' shadows world-scope name '${worldName}'`,
              'warning',
            ),
          ),
  );

  const articleProblems = aliases.flatMap((entry) =>
    hasLeadingArticle(entry.alias.name)
      ? [
          problemOf(
            entry,
            `Duplicate object or NPC alias '${entry.alias.name}': a leading article never matches as written`,
          ),
        ]
      : [],
  );

  const repeatProblems: ScopedAliasProblem[] = [];
  for (const group of groups.values()) {
    const byName = Map.groupBy(group, (entry) => entry.alias.name);
    for (const [name, sameName] of byName) {
      const ownerCount = new Set(sameName.map((entry) => entry.ownerIndex))
        .size;
      // A non-world name may repeat across owners; only one owner repeating it
      // in the same scope is a defect.
      const isRepeat =
        sameName.length > 1 &&
        (sameName[0]?.alias.scope.kind === 'world' ||
          sameName.length > ownerCount);
      const first = sameName[0];
      if (isRepeat && first !== undefined) {
        repeatProblems.push(
          problemOf(first, `Duplicate object or NPC alias '${name}'`),
        );
      }
    }
  }

  const equivalenceProblems = groups
    .values()
    .flatMap((group) =>
      group.flatMap((left, index) =>
        group
          .slice(index + 1)
          .flatMap((right) =>
            left.ownerIndex !== right.ownerIndex &&
            left.alias.name !== right.alias.name &&
            isEquivalentName(left.alias.name, right.alias.name)
              ? [
                  problemOf(
                    left,
                    `Duplicate object or NPC alias '${left.alias.name}': equivalent to '${right.alias.name}'`,
                  ),
                ]
              : [],
          ),
      ),
    )
    .toArray();

  return [
    ...roomProblems,
    ...articleProblems,
    ...repeatProblems,
    ...equivalenceProblems,
    ...shadowProblems,
  ];
}
