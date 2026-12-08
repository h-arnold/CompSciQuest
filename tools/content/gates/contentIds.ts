// content-ids gate: unique IDs, unique aliases, ID prefixes and resolvable
// references.

import type {
  Finding,
  ParsedCardSet,
  ValidationOptions,
} from '../contracts.ts';
import {
  hasLeadingArticle,
  isEquivalentName,
} from '../../../src/core/commands/NameMatching.ts';
import {
  auditedAreaLikes,
  asArray,
  asObjectArray,
  asText,
  collection,
  DIRECTIONS,
  finding,
  idsOf,
  knownTopicIds,
  stringList,
  type CardEntry,
} from './common.ts';
import { bundleOf } from '../adapt.ts';
import { conditionTargetsOf } from '../../../src/core/rules/ConditionValidation.ts';
import { variantConditionProblems } from '../../../src/content/VariantTextValidation.ts';

const PREFIXES: Readonly<Record<string, string>> = {
  worlds: 'world-',
  rooms: 'room-',
  items: 'item-',
  actors: 'npc-',
  actorStates: 'actorstate-',
  conversationTopics: 'topic-',
  conversationNodes: 'node-',
  quizzes: 'quiz-',
  questions: 'q-',
  puzzles: 'puzzle-',
  hazards: 'hazard-',
  hintSequences: 'hint-',
};

const COLLECTIONS: readonly string[] = [
  ...Object.keys(PREFIXES),
  'areas',
  'topics',
];

function repeats(values: readonly string[]): readonly string[] {
  const seen = new Set<string>();
  const repeated = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) repeated.add(value);
    seen.add(value);
  }
  return [...repeated];
}

function duplicateFindings(cards: ParsedCardSet): readonly Finding[] {
  const found: Finding[] = [];
  for (const key of COLLECTIONS) {
    const items = collection(cards, key);
    for (const item of items) {
      const id = asText(item.data['id']);
      if (id.length === 0) continue;
      // A world is declared exactly once across the whole card set.
      if (items.filter((entry) => asText(entry.data['id']) === id).length > 1) {
        found.push(
          finding(
            item.path,
            id,
            `Duplicate artifact ID '${id}' in ${key}`,
            'content-ids',
          ),
        );
      }
    }
  }
  return found;
}

// One declared name on the resolution surface, tagged with its owner so
// equivalence is only ever reported between different owners.
interface AliasOwner {
  readonly alias: string;
  readonly ownerIndex: number;
  readonly path: string;
}

// Policy A (parser-prose-surface.md §2/§7): the command seam strips one leading
// article, so an article-led name can never match as written.
function articleFindings(
  itemOwners: readonly CardEntry[],
  aliases: readonly AliasOwner[],
): readonly Finding[] {
  return [
    ...itemOwners.flatMap((item) => {
      const name = asText(item.data['name']);
      return hasLeadingArticle(name)
        ? [
            finding(
              item.path,
              item.entry,
              `Item name '${name}' must not begin with an article`,
              'content-ids',
            ),
          ]
        : [];
    }),
    ...aliases.flatMap((entry) =>
      hasLeadingArticle(entry.alias)
        ? [
            finding(
              entry.path,
              entry.alias,
              // The existing alias-identity wording keeps the boot adapter
              // (tools/content/adapt.ts gateOf) classifying the mirrored
              // problem under content-ids.
              `Duplicate object or NPC alias '${entry.alias}': a leading article never matches as written`,
              'content-ids',
            ),
          ]
        : [],
    ),
  ];
}

// §7: symmetric full-name equivalence after normalisation (article stripped,
// regular plural on the final word only). Head-noun overlap is excluded by the
// owner in NameMatching.ts. Exact repeats are reported separately and skipped.
function equivalenceFindings(
  aliases: readonly AliasOwner[],
): readonly Finding[] {
  return aliases.flatMap((left, index) =>
    aliases
      .slice(index + 1)
      .flatMap((right) =>
        left.ownerIndex !== right.ownerIndex &&
        left.alias !== right.alias &&
        isEquivalentName(left.alias, right.alias)
          ? [
              finding(
                left.path,
                left.alias,
                `Duplicate object or NPC alias '${left.alias}': equivalent to '${right.alias}'`,
                'content-ids',
              ),
            ]
          : [],
      ),
  );
}

function aliasFindings(cards: ParsedCardSet): readonly Finding[] {
  const itemOwners = collection(cards, 'items');
  const owners = [...itemOwners, ...collection(cards, 'actors')];
  const aliases: readonly AliasOwner[] = owners.flatMap((item, ownerIndex) =>
    stringList(item.data['aliases']).map((alias) => ({
      alias,
      ownerIndex,
      path: item.path,
    })),
  );
  return [
    ...articleFindings(itemOwners, aliases),
    ...repeats(aliases.map((entry) => entry.alias)).map((alias) => {
      const owner = aliases.find((entry) => entry.alias === alias);
      return finding(
        owner?.path ?? '',
        alias,
        `Duplicate object or NPC alias '${alias}'`,
        'content-ids',
      );
    }),
    ...equivalenceFindings(aliases),
  ];
}

function prefixProblem(id: string, prefix: string): string | undefined {
  return id.length > 0 && !id.startsWith(prefix)
    ? `ID '${id}' must carry the ${prefix} prefix`
    : undefined;
}

function badPrefix(
  item: { readonly path: string; readonly entry: string },
  id: string,
  prefix: string,
): readonly Finding[] {
  const message = prefixProblem(id, prefix);
  return message === undefined
    ? []
    : [finding(item.path, item.entry, message, 'content-ids')];
}

function prefixFindings(cards: ParsedCardSet): readonly Finding[] {
  const collected = Object.entries(PREFIXES).flatMap(([key, prefix]) =>
    collection(cards, key).flatMap((item) =>
      badPrefix(item, asText(item.data['id']), prefix),
    ),
  );
  const areas = collection(cards, 'areas').flatMap((item) =>
    badPrefix(item, asText(item.data['id']), 'area-'),
  );
  const definitions = cards.cards.flatMap((card) => {
    const definition = asObjectArray([card.data['definition']]);
    return definition.flatMap((data) =>
      badPrefix(
        { path: card.path, entry: asText(data['id']) },
        asText(data['id']),
        'area-',
      ),
    );
  });
  return [...collected, ...areas, ...definitions];
}

function metadataTopicFindings(
  cards: ParsedCardSet,
  known: ReadonlySet<string>,
): readonly Finding[] {
  return cards.cards.flatMap((card) => {
    const item = { path: card.path, entry: asText(card.data['kind']) };
    return stringList(card.data['topicIds']).flatMap((id) =>
      known.has(id)
        ? []
        : [
            finding(
              item.path,
              item.entry,
              `Unknown topic ID '${id}'`,
              'content-ids',
            ),
          ],
    );
  });
}

function entryTopicFindings(
  cards: ParsedCardSet,
  known: ReadonlySet<string>,
): readonly Finding[] {
  return collection(cards, 'rooms').flatMap((room) =>
    stringList(room.data['topicIds']).flatMap((id) =>
      known.has(id)
        ? []
        : [
            finding(
              room.path,
              room.entry,
              `Unknown topic ID '${id}'`,
              'content-ids',
            ),
          ],
    ),
  );
}

function quizTopicFindings(
  cards: ParsedCardSet,
  known: ReadonlySet<string>,
): readonly Finding[] {
  return ['puzzles', 'quizzes'].flatMap((key) =>
    collection(cards, key).flatMap((item) => {
      const id = asText(item.data['topicId']);
      return id.length === 0 || known.has(id)
        ? []
        : [
            finding(
              item.path,
              item.entry,
              `Unknown topic ID '${id}'`,
              'content-ids',
            ),
          ];
    }),
  );
}

function hintTargetFindings(
  cards: ParsedCardSet,
  known: ReadonlySet<string>,
): readonly Finding[] {
  const artefacts = new Set([
    ...known,
    ...idsOf(collection(cards, 'puzzles')),
    ...idsOf(collection(cards, 'quizzes')),
    ...idsOf(collection(cards, 'rooms')),
  ]);
  return collection(cards, 'hintSequences').flatMap((hint) =>
    artefacts.size === 0
      ? []
      : stringList(hint.data['targets'])
          .filter((id) => !artefacts.has(id))
          .map((id) =>
            finding(
              hint.path,
              hint.entry,
              `Unknown hint target '${id}'`,
              'content-ids',
            ),
          ),
  );
}

function topicFindings(
  cards: ParsedCardSet,
  options: ValidationOptions,
): readonly Finding[] {
  const known = knownTopicIds(cards, options);
  // With no known ids there is no registry to check against, so reference
  // checks are skipped rather than guessed (knownTopicIds() in common.ts owns
  // that rule).
  if (known.size === 0) return [];
  return [
    ...metadataTopicFindings(cards, known),
    ...entryTopicFindings(cards, known),
    ...quizTopicFindings(cards, known),
    ...hintTargetFindings(cards, known),
  ];
}

// Plan §3.7 Step B item 4: the hard replacement for the retired
// `coverage-topic-headings` unchecked clause. The CLI's coverageOptions() sets
// `requireSpecTopicRegistry` on the whole-card-set path; fragment fixtures
// that deliberately omit the spec-topics card keep the flag unset and stay
// clean.
function registryFindings(
  cards: ParsedCardSet,
  options: ValidationOptions,
): readonly Finding[] {
  if (
    options.requireSpecTopicRegistry !== true ||
    collection(cards, 'topics').length > 0
  ) {
    return [];
  }
  return [
    finding(
      cards.cards[0]?.path ?? '',
      'spec-topics',
      'The spec-topic registry is missing or empty: a spec-topics card must declare a topics collection',
      'content-ids',
    ),
  ];
}

function exitFindings(
  cards: ParsedCardSet,
  roomIds: ReadonlySet<string>,
): readonly Finding[] {
  return collection(cards, 'rooms').flatMap((room) => {
    const exits = asObjectArray(room.data['exits']);
    // Authoring spells the target `to:`; the canonical normaliser maps it to
    // `targetRoomId`. Accept both when this gate is called on raw parsed cards.
    const missing = exits
      .map((exit) => asText(exit['targetRoomId'] ?? exit['to']))
      .filter((id) => roomIds.size > 0 && !roomIds.has(id))
      .map((id) =>
        finding(
          room.path,
          room.entry,
          `Exit target '${id}' is not a declared room`,
          'content-ids',
        ),
      );
    const invalid = exits
      .map((exit) => asText(exit['direction']))
      .filter((direction) => !DIRECTIONS.has(direction))
      .map((direction) =>
        finding(
          room.path,
          room.entry,
          `Invalid exit direction '${direction}'`,
          'content-ids',
        ),
      );
    return [...missing, ...invalid];
  });
}

function movePlayerFindings(
  cards: ParsedCardSet,
  roomIds: ReadonlySet<string>,
): readonly Finding[] {
  return cards.cards.flatMap((card) =>
    asArray(card.data['entryEffects']).flatMap((effect) => {
      const record =
        typeof effect === 'object' && effect !== null
          ? (effect as Record<string, unknown>)
          : {};
      if (asText(record['kind']) !== 'move-player') return [];
      const id = asText(record['roomId']);
      return roomIds.size > 0 && !roomIds.has(id)
        ? [
            finding(
              card.path,
              asText(card.data['kind']),
              `move-player target '${id}' is not a declared room`,
              'content-ids',
            ),
          ]
        : [];
    }),
  );
}

// D5: an item's initial owner may be a declared room or a declared
// non-portable item fixture (storage-schema.md §3.3, areas.md §3). A portable
// item is never a fixture.
function ownerFindings(
  cards: ParsedCardSet,
  roomIds: ReadonlySet<string>,
  fixtureIds: ReadonlySet<string>,
): readonly Finding[] {
  return collection(cards, 'items').flatMap((item) => {
    const id = asText(item.data['initialRoom']);
    return roomIds.size > 0 && !roomIds.has(id) && !fixtureIds.has(id)
      ? [
          finding(
            item.path,
            item.entry,
            `Room reference '${id}' is not a declared room or non-portable item fixture`,
            'content-ids',
          ),
        ]
      : [];
  });
}

// An area's level start is a room, never a fixture item, so it keeps the
// stricter target set (content-toolchain.md §4).
function startRoomFindings(
  cards: ParsedCardSet,
  roomIds: ReadonlySet<string>,
): readonly Finding[] {
  return auditedAreaLikes(cards).flatMap((area) => {
    const id = asText(area.data['startRoomId']);
    return roomIds.size > 0 && !roomIds.has(id)
      ? [
          finding(
            area.path,
            area.entry,
            `Room reference '${id}' is not a declared room`,
            'content-ids',
          ),
        ]
      : [];
  });
}

function referenceFindings(cards: ParsedCardSet): readonly Finding[] {
  const roomIds = idsOf(collection(cards, 'rooms'));
  const fixtureIds = new Set(
    collection(cards, 'items')
      .filter((item) => item.data['portable'] === false)
      .map((item) => asText(item.data['id'])),
  );
  return [
    ...exitFindings(cards, roomIds),
    ...movePlayerFindings(cards, roomIds),
    ...ownerFindings(cards, roomIds, fixtureIds),
    ...startRoomFindings(cards, roomIds),
  ];
}

// Entity markers belong in room descriptions only. Other authored strings may
// keep Markdown emphasis, but a `${npc:` / `${item:` marker there is a finding.
const MARKER_START = /\$\{(npc|item):/gu;

type MarkerScope = 'card' | 'room' | 'description';
type MarkerIds = Readonly<Record<'npc' | 'item', ReadonlySet<string>>>;

interface MarkerOccurrence {
  readonly kind: 'npc' | 'item';
  readonly literal: string;
  readonly id: string;
}

function markerOccurrences(text: string): readonly MarkerOccurrence[] {
  const found: MarkerOccurrence[] = [];
  for (const match of text.matchAll(MARKER_START)) {
    const prefix = match[0];
    const start = match.index;
    if (prefix === undefined || start === undefined) continue;
    const kind = match[1] === 'npc' ? 'npc' : 'item';
    const close = text.indexOf('}', start + prefix.length);
    if (close === -1) {
      found.push({ kind, literal: text.slice(start), id: '' });
      continue;
    }
    found.push({
      kind,
      literal: text.slice(start, close + 1),
      id: text.slice(start + prefix.length, close),
    });
  }
  return found;
}

function roomMarkerFindings(
  text: string,
  path: string,
  entry: string,
  ids: MarkerIds,
): readonly Finding[] {
  return markerOccurrences(text).flatMap((marker) => {
    if (marker.id === '') {
      return [
        finding(
          path,
          entry,
          `Malformed entity marker '${marker.literal}'`,
          'content-ids',
        ),
      ];
    }
    return ids[marker.kind].has(marker.id)
      ? []
      : [
          finding(
            path,
            entry,
            `Unresolved entity marker id '${marker.id}' in '${marker.literal}'`,
            'content-ids',
          ),
        ];
  });
}

function disallowedMarkerFindings(
  text: string,
  path: string,
  entry: string,
): readonly Finding[] {
  return markerOccurrences(text).map((marker) =>
    finding(
      path,
      entry,
      `Entity marker '${marker.literal}' is only allowed in rooms[].description`,
      'content-ids',
    ),
  );
}

function markerTextFindings(
  value: unknown,
  scope: MarkerScope,
  path: string,
  entry: string,
  ids: MarkerIds,
): readonly Finding[] {
  if (typeof value === 'string') {
    return scope === 'description'
      ? roomMarkerFindings(value, path, entry, ids)
      : disallowedMarkerFindings(value, path, entry);
  }
  if (Array.isArray(value)) {
    return value.flatMap((item) =>
      markerTextFindings(item, scope, path, entry, ids),
    );
  }
  if (typeof value !== 'object' || value === null) return [];
  const record = value as Record<string, unknown>;
  const nextEntry = typeof record['id'] === 'string' ? record['id'] : entry;
  return Object.entries(record).flatMap(([key, nested]) =>
    markerTextFindings(
      nested,
      scope === 'room' && key === 'description' ? 'description' : scope,
      path,
      nextEntry,
      ids,
    ),
  );
}

function entityMarkerFindings(cards: ParsedCardSet): readonly Finding[] {
  const ids: MarkerIds = {
    npc: idsOf(collection(cards, 'actors')),
    item: idsOf(collection(cards, 'items')),
  };
  return cards.cards.flatMap((card) =>
    Object.entries(card.data).flatMap(([key, value]) =>
      markerTextFindings(
        value,
        key === 'rooms' ? 'room' : 'card',
        card.path,
        asText(card.data['id']) || key,
        ids,
      ),
    ),
  );
}

// Variant `when` values are checked through the one condition owner at
// authoring time, with targets derived from a single bundleOf(cards) pass
// so the content-ids messages match the boot copy that sharedFindings()
// subtracts.
function variantConditionFindings(cards: ParsedCardSet): readonly Finding[] {
  const bundle = bundleOf(cards);
  const targets = conditionTargetsOf(bundle);
  return variantConditionProblems(
    bundle.rooms.all,
    bundle.items.all,
    targets,
  ).map((problem) => {
    const key = problem.ownerKind === 'room' ? 'rooms' : 'items';
    const owner = collection(cards, key).find(
      (entry) => asText(entry.data['id']) === problem.ownerId,
    );
    return finding(
      owner?.path ?? cards.cards[0]?.path ?? '',
      problem.ownerId,
      problem.message,
      'content-ids',
    );
  });
}

export function checkContentIds(
  cards: ParsedCardSet,
  options: ValidationOptions,
): readonly Finding[] {
  return [
    ...duplicateFindings(cards),
    ...aliasFindings(cards),
    ...prefixFindings(cards),
    ...topicFindings(cards, options),
    ...registryFindings(cards, options),
    ...referenceFindings(cards),
    ...variantConditionFindings(cards),
    ...entityMarkerFindings(cards),
  ];
}
