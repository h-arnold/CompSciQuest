// Renderer index (quests.md §6, quests-renderer plan §5.3): one ID map per ref
// slot kind over the validated catalogues, each entry carrying its card-path
// source. Scenery is flattened from canonical rooms and enriched with the raw
// card targetedPuts rows by (room ID, scenery ID).

import type { ParsedCardSet } from '../contracts.ts';
import type { BuiltCatalogues } from '../catalogues.ts';

// The index reads only the assembled catalogues and their card paths, so a
// caller with that pair (a full build or the gate's bare assembly) shares
// this one builder without a validation round-trip.
export type RenderIndexSource = Pick<
  BuiltCatalogues,
  'catalogues' | 'cardPaths'
>;
import { asObjectArray, asText, stringList } from '../gates/common.ts';

export const REF_SLOTS = [
  'rooms',
  'items',
  'scenery',
  'actors',
  'actorStates',
  'topics',
  'nodes',
  'puzzles',
  'quizzes',
  'hazards',
  'hints',
] as const;

export type ReferenceSlot = (typeof REF_SLOTS)[number];

export interface IndexEntry {
  readonly id: string;
  readonly data: Record<string, unknown>;
  readonly cardPath: string;
}

export interface QuizEntry extends IndexEntry {
  readonly questions: readonly IndexEntry[];
}

export interface RenderIndex {
  readonly rooms: ReadonlyMap<string, IndexEntry>;
  readonly items: ReadonlyMap<string, IndexEntry>;
  readonly scenery: ReadonlyMap<string, IndexEntry>;
  readonly actors: ReadonlyMap<string, IndexEntry>;
  readonly actorStates: ReadonlyMap<string, IndexEntry>;
  readonly topics: ReadonlyMap<string, IndexEntry>;
  readonly nodes: ReadonlyMap<string, IndexEntry>;
  readonly puzzles: ReadonlyMap<string, IndexEntry>;
  readonly quizzes: ReadonlyMap<string, QuizEntry>;
  readonly hazards: ReadonlyMap<string, IndexEntry>;
  readonly hints: ReadonlyMap<string, IndexEntry>;
  readonly specTopics: ReadonlyMap<string, IndexEntry>;
}

function mapOf(
  entries: readonly Record<string, unknown>[],
  cardPaths: Readonly<Record<string, string>>,
): ReadonlyMap<string, IndexEntry> {
  const map = new Map<string, IndexEntry>();
  for (const data of entries) {
    const id = asText(data['id']);
    if (id.length === 0) continue;
    map.set(id, { id, data, cardPath: cardPaths[id] ?? '' });
  }
  return map;
}

// Canonical scenery keeps its ID, scoped aliases and normalised description but
// drops card targetedPuts rows (adapt.ts sceneryOf). The index overlays those
// rows verbatim so later Actions derivation can reach them through the
// canonical entry.
function sceneryMap(
  build: RenderIndexSource,
  cards: ParsedCardSet,
): ReadonlyMap<string, IndexEntry> {
  const rawScenery = new Map<string, readonly Record<string, unknown>[]>();
  for (const card of cards.cards) {
    const rooms = asObjectArray(card.data['rooms']);
    for (const room of rooms) {
      const roomId = asText(room['id']);
      const entries = asObjectArray(room['scenery']);
      if (roomId.length > 0 && entries.length > 0)
        rawScenery.set(roomId, entries);
    }
  }
  const map = new Map<string, IndexEntry>();
  for (const room of build.catalogues.rooms) {
    const roomId = asText(room['id']);
    const sceneryEntries = asObjectArray(room['scenery']);
    for (const scenery of sceneryEntries) {
      const id = asText(scenery['id']);
      if (id.length === 0) continue;
      const raw = rawScenery
        .get(roomId)
        ?.find((entry) => asText(entry['id']) === id);
      const targetedPuts = raw?.['targetedPuts'];
      const data = {
        ...scenery,
        roomId,
        ...(targetedPuts !== undefined && { targetedPuts }),
      };
      map.set(id, { id, data, cardPath: build.cardPaths[id] ?? '' });
    }
  }
  return map;
}

function joinQuizQuestions(
  quizzes: ReadonlyMap<string, IndexEntry>,
  questions: ReadonlyMap<string, IndexEntry>,
): ReadonlyMap<string, QuizEntry> {
  const joined = new Map<string, QuizEntry>();
  for (const [id, entry] of quizzes) {
    joined.set(id, {
      ...entry,
      questions: stringList(entry.data['questionIds']).flatMap((questionId) => {
        const question = questions.get(questionId);
        return question === undefined ? [] : [question];
      }),
    });
  }
  return joined;
}

export function buildRenderIndex(
  build: RenderIndexSource,
  cards: ParsedCardSet,
): RenderIndex {
  const { catalogues, cardPaths } = build;
  return {
    rooms: mapOf(catalogues.rooms, cardPaths),
    items: mapOf(catalogues.items, cardPaths),
    scenery: sceneryMap(build, cards),
    actors: mapOf(catalogues.actors, cardPaths),
    actorStates: mapOf(catalogues.actorStates, cardPaths),
    topics: mapOf(catalogues.conversationTopics, cardPaths),
    nodes: mapOf(catalogues.nodes, cardPaths),
    puzzles: mapOf(catalogues.puzzles, cardPaths),
    quizzes: joinQuizQuestions(
      mapOf(catalogues.quizzes, cardPaths),
      mapOf(catalogues.questions, cardPaths),
    ),
    hazards: mapOf(catalogues.hazards, cardPaths),
    hints: mapOf(catalogues.hints, cardPaths),
    specTopics: mapOf(catalogues.specTopics, cardPaths),
  };
}

// The one slot map a ref ID is resolved against: a ref only ever looks in its
// own slot, so a wrong-kind reference misses instead of hitting another map.
export function referenceMap(
  index: RenderIndex,
  slot: ReferenceSlot,
): ReadonlyMap<string, IndexEntry> {
  return slot === 'quizzes' ? index.quizzes : index[slot];
}

export function kindOf(
  index: RenderIndex,
  id: string,
): ReferenceSlot | undefined {
  return REF_SLOTS.find((slot) => referenceMap(index, slot).has(id));
}

function displayName(entry: IndexEntry | undefined, id: string): string {
  if (entry === undefined) return id;
  for (const key of ['title', 'name', 'displayName', 'prompt']) {
    const value = asText(entry.data[key]);
    if (value.length > 0) return value;
  }
  return id;
}

export function artefactName(index: RenderIndex, id: string): string {
  const entry =
    index.puzzles.get(id) ??
    index.quizzes.get(id) ??
    index.items.get(id) ??
    index.actors.get(id) ??
    index.topics.get(id);
  return displayName(entry, id);
}

export function roomName(index: RenderIndex, id: string): string {
  return displayName(index.rooms.get(id), id);
}

export function specTopicName(index: RenderIndex, id: string): string {
  return displayName(index.specTopics.get(id), id);
}
