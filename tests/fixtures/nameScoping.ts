// In-memory fixtures for the scoped-name mechanism
// (docs/feature-plans/scoped-names-and-variants.md §3): the canonical scope
// DTO re-exported under fixture names, scope constructors, and named seam
// loaders for src/core/commands/NameScoping.ts and NameMatching.ts. Every load
// goes through tests/fixtures/seams.ts, so a missing module or export is a
// named assertion failure, never a collection error. Nothing here reads
// authored YAML, browser storage, the wall clock, Math.random or the network.
import type { ActorDefinition } from '../../src/content/ActorDefinition';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import type { NameScope, ScopedAlias } from '../../src/content/NameScope';
import type { RoomDefinition } from '../../src/content/RoomDefinition';
import type { GameState } from '../../src/core/GameState';
import type { NameCandidate } from '../../src/core/commands/NameMatching';
import { catalogueOf, makeRuntimeState, makeStateDto } from './persistence';
import { loadSeam } from './seams';

// The canonical scope DTO from src/content/NameScope.ts (plan §3.1). Runtime
// assertions compare the seam's output against these literals; the types are
// re-exported under their fixture names so existing call sites stay readable.
export type NameScopeLike = NameScope;

export type ScopedAliasLike = ScopedAlias;

export function worldScope(): NameScopeLike {
  return { kind: 'world' };
}

export function areaScope(): NameScopeLike {
  return { kind: 'area' };
}

export function roomScope(...roomIds: string[]): NameScopeLike {
  return { kind: 'room', roomIds };
}

export function scopedAlias(
  name: string,
  scope: NameScopeLike = worldScope(),
): ScopedAliasLike {
  return { name, scope };
}

// ---------------------------------------------------------------------------
// Named seams for src/core/commands/NameScoping.ts and NameMatching.ts.
// ---------------------------------------------------------------------------

export type ParseAliasEntry = (
  entry: unknown,
  defaultScope: NameScopeLike,
) => ScopedAliasLike;

export function loadParseAliasEntry(): Promise<ParseAliasEntry> {
  return loadSeam<ParseAliasEntry>(
    '../../src/core/commands/NameScoping',
    'parseAliasEntry',
    'plan §3.1/D4 — one alias-entry parser used for items, actors and scenery',
  );
}

export type TierName = 'room' | 'area' | 'world';

export interface LocationTiersLike {
  readonly roomId: string;
  readonly worldId?: string;
  readonly areaId?: string;
}

export type LocationTiers = (
  bundle: ContentBundle,
  roomId: string,
) => LocationTiersLike;

export function loadLocationTiers(): Promise<LocationTiers> {
  return loadSeam<LocationTiers>(
    '../../src/core/commands/NameScoping',
    'locationTiers',
    'plan §3.2 — thin composition over areaPairForRoom',
  );
}

// Opaque by design: the tests never inspect the index, only pass it back to
// the resolver seams that own it.

export type BuildNameIndex = (bundle: ContentBundle) => unknown;

export function loadBuildNameIndex(): Promise<BuildNameIndex> {
  return loadSeam<BuildNameIndex>(
    '../../src/core/commands/NameScoping',
    'buildNameIndex',
    'plan §3.3 — one candidate index over items, actors and room scenery',
  );
}

export type CandidatesInTier = (
  index: unknown,
  tiers: LocationTiersLike,
  tier: TierName,
  state: GameState,
) => readonly NameCandidate[];

export function loadCandidatesInTier(): Promise<CandidatesInTier> {
  return loadSeam<CandidatesInTier>(
    '../../src/core/commands/NameScoping',
    'candidatesInTier',
    'plan §3.3 — the eight-phase matcher applies inside each tier',
  );
}

export type ResolveScopedName = (
  phrase: string,
  index: unknown,
  state: GameState,
) => string | undefined;

export function loadResolveScopedName(): Promise<ResolveScopedName> {
  return loadSeam<ResolveScopedName>(
    '../../src/core/commands/NameScoping',
    'resolveScopedName',
    'plan §3.3 — room, then area, then world; no fall-through on ambiguity',
  );
}

// ---------------------------------------------------------------------------
// Deterministic bundle and state scenes. Aliases here are already in the
// post-parser ScopedAlias form; the parser contract itself is pinned separately
// in tests/parser/ScopedAliasEntry.test.ts.
// ---------------------------------------------------------------------------

export interface SceneryFixture {
  readonly id: string;
  readonly aliases: readonly ScopedAliasLike[];
  readonly description?: string;
}

export interface RoomFixture {
  readonly id: string;
  readonly scenery?: readonly SceneryFixture[];
}

export interface ItemFixture {
  readonly id: string;
  readonly aliases: readonly ScopedAliasLike[];
  readonly name?: string;
  readonly areaId?: string;
  readonly initialRoom?: string;
}

export interface ActorFixture {
  readonly id: string;
  readonly aliases: readonly ScopedAliasLike[];
  readonly areaId?: string;
}

export interface AreaFixture {
  readonly id: string;
  readonly roomIds: readonly string[];
}

export interface ScopingSceneOptions {
  readonly roomId: string;
  readonly rooms: readonly RoomFixture[];
  readonly items?: readonly ItemFixture[];
  readonly actors?: readonly ActorFixture[];
  // When omitted the current room sits in area-stub, which holds every
  // declared room. Supplied areas replace that default entirely.
  readonly areas?: readonly AreaFixture[];
  // Defaults make every declared entity reachable, so a filter test only has
  // to hide the one entity it is about.
  readonly seededActorIds?: readonly string[];
  readonly roomInventory?: readonly string[];
  readonly inventory?: readonly string[];
}

export interface ScopingScene {
  readonly bundle: ContentBundle;
  readonly state: GameState;
}

const WORLD_ID = 'world-stub';
const HOME_AREA_ID = 'area-stub';

export function scopingScene(options: ScopingSceneOptions): ScopingScene {
  const itemFixtures = options.items ?? [];
  const actorFixtures = options.actors ?? [];
  const itemIds = itemFixtures.map((item) => item.id);
  const roomIds = options.rooms.map((room) => room.id);
  const areas: readonly AreaFixture[] = options.areas ?? [
    { id: HOME_AREA_ID, roomIds: [...new Set([options.roomId, ...roomIds])] },
  ];
  const homeAreaId =
    areas.find((area) => area.roomIds.includes(options.roomId))?.id ??
    areas[0]?.id ??
    HOME_AREA_ID;

  const rooms = options.rooms.map((room) => ({
    id: room.id,
    title: room.id,
    description: `The ${room.id}.`,
    exits: [],
    entryEffects: [],
    score: 0,
    ...(room.scenery !== undefined && {
      scenery: room.scenery.map((entry) => ({
        id: entry.id,
        aliases: entry.aliases,
        description: entry.description ?? `${entry.id} description.`,
      })),
    }),
  })) as unknown as readonly RoomDefinition[];

  const items = itemFixtures.map((item) => ({
    id: item.id,
    name: item.name ?? `Fixture ${item.id}`,
    aliases: item.aliases,
    portable: true,
    description: `${item.id} description.`,
    initialRoom: item.initialRoom ?? options.roomId,
    ...(item.areaId !== undefined && { areaId: item.areaId }),
  })) as unknown as readonly ItemDefinition[];

  const actors = actorFixtures.map((actor) => ({
    id: actor.id,
    aliases: actor.aliases,
    initialStateId: 'idle',
    ...(actor.areaId !== undefined && { areaId: actor.areaId }),
  })) as unknown as readonly ActorDefinition[];

  const seededActorIds =
    options.seededActorIds ?? actorFixtures.map((actor) => actor.id);
  const roomInventory = options.roomInventory ?? itemIds;

  const base = makeStateDto({
    player: {
      position: {
        worldId: WORLD_ID,
        areaId: homeAreaId,
        roomId: options.roomId,
      },
      inventory: options.inventory ?? [],
      lives: 3,
    },
    rooms: Object.fromEntries(
      roomIds.map((id) => [
        id,
        { inventory: id === options.roomId ? [...roomInventory] : [] },
      ]),
    ),
    npcs: Object.fromEntries(
      seededActorIds.map((id) => [
        id,
        { stateId: 'idle', knownTopics: [], inventory: [], topicUses: {} },
      ]),
    ),
  });

  const bundle: ContentBundle = {
    ...catalogueBundle(),
    areas: catalogueOf(
      areas.map((area) => ({
        id: area.id,
        worldId: WORLD_ID,
        name: area.id,
        roomIds: area.roomIds,
        startRoomId: area.roomIds[0] ?? options.roomId,
        lives: 3,
      })),
    ),
    rooms: catalogueOf(rooms),
    items: catalogueOf(items),
    actors: catalogueOf(actors),
    actorStates: catalogueOf([
      { id: 'idle', stateDesc: 'Waiting.', specialDesc: 'A waiting figure.' },
    ]),
  };

  return { bundle, state: makeRuntimeState(base) };
}

// The smallest declared bundle shell: localBundle's worlds and empty
// mechanics catalogues, with rooms, areas, items and actors replaced per scene.
function catalogueBundle(): ContentBundle {
  return {
    worlds: catalogueOf([
      {
        id: WORLD_ID,
        name: 'Stub World',
        areaIds: [HOME_AREA_ID],
        startAreaId: HOME_AREA_ID,
        lives: 3,
      },
    ]),
    areas: catalogueOf([]),
    rooms: catalogueOf([]),
    items: catalogueOf([]),
    actors: catalogueOf([]),
    actorStates: catalogueOf([]),
    conversationTopics: catalogueOf([]),
    nodes: catalogueOf([]),
    quizzes: catalogueOf([]),
    questions: catalogueOf([]),
    puzzles: catalogueOf([]),
    hazards: catalogueOf([]),
    hints: catalogueOf([]),
    specTopics: {
      getById(): undefined {
        return;
      },
      getByRoomId(): readonly never[] {
        return [];
      },
      getByAreaId(): readonly never[] {
        return [];
      },
    },
  };
}
