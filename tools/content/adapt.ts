// Adapter from parsed YAML cards to the canonical ContentBundle so the shared
// runtime validator (src/content/validateContent.ts) remains the single owner
// of the structural checks it already implements.

import type { AreaDefinition } from '../../src/content/AreaDefinition.ts';
import { catalogueOf } from '../../src/content/Catalogue.ts';
import type { ContentBundle } from '../../src/content/ContentBundle.ts';
import type { ItemDefinition } from '../../src/content/ItemDefinition.ts';
import type { NameScope } from '../../src/content/NameScope.ts';
import type { RoomDefinition } from '../../src/content/RoomDefinition.ts';
import type { SceneryDefinition } from '../../src/content/SceneryDefinition.ts';
import type { WorldDefinition } from '../../src/content/WorldDefinition.ts';
import type { ScopedAlias } from '../../src/content/NameScope.ts';
import { areaPairForRoom } from '../../src/core/AreaProgress.ts';
import {
  parseAliasEntry,
  scopedAliasProblems,
} from '../../src/core/commands/NameScoping.ts';
import type { SpecTopic } from '../../src/core/scoring/SpecTopic.ts';
import {
  aliasOwners,
  interactionShapeProblems,
  validateContent,
} from '../../src/content/validateContent.ts';
import {
  variantConditionProblems,
  variantTextProblems,
} from '../../src/content/VariantTextValidation.ts';
import { conditionTargetsOf } from '../../src/core/rules/ConditionValidation.ts';
import type { Finding, ParsedCardSet, ValidationOptions } from './contracts.ts';
import {
  asRecord,
  auditedAreaLikes,
  asText,
  coverageIds,
  finding,
} from './gates/common.ts';

function strings(value: unknown): readonly string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : [];
}

// One authored quiz option may arrive as a string, a numeric or boolean scalar,
// or a single-entry YAML map. Render each as one string so the canonical
// QuizQuestion.options stays string-only, in declaration order and with no
// authored option dropped (combat.md §2, content-toolchain.md §5).
export function optionTextOf(value: unknown): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  if (Array.isArray(value)) {
    return value.map((item: unknown) => optionTextOf(item)).join(', ');
  }
  const record = asRecord(value);
  return record === undefined
    ? ''
    : Object.entries(record)
        .map(([key, entry]) => `${key}: ${optionTextOf(entry)}`)
        .join(', ');
}

function numbers(value: unknown): readonly number[] {
  return Array.isArray(value)
    ? value.filter((item): item is number => typeof item === 'number')
    : [];
}

function text(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function number(value: unknown): number {
  return typeof value === 'number' ? value : 0;
}

function isTrue(value: unknown): boolean {
  return value === true;
}

// A plain string or a block with an array of variants is preserved
// unchanged, even when the block authors no string default: the renderer
// catalogue must carry defaultless blocks so their variants print (with
// an empty Default label on a no-selection repeat). Anything else yields
// undefined so the caller can apply its existing fallback ('' for a
// description, omission otherwise). A missing or non-string default
// stays a malformed card for the schema and validator findings to
// report, and the adapter still never throws.
export function variantTextOf(value: unknown): unknown {
  if (typeof value === 'string') return value;
  const record = asRecord(value);
  if (record === undefined) return undefined;
  return Array.isArray(record['variants']) ? value : undefined;
}

function descriptionOf(value: unknown): string {
  return (variantTextOf(value) ?? '') as string;
}

export function useTextOf(value: unknown): ItemDefinition['useText'] {
  const record = asRecord(value);
  if (record === undefined) return undefined;
  const success = variantTextOf(record['success']);
  if (success === undefined) return undefined;
  const blocked = variantTextOf(record['blocked']);
  return {
    success,
    ...(blocked !== undefined && { blocked }),
  } as unknown as ItemDefinition['useText'];
}

function unpack(value: unknown): readonly Record<string, unknown>[] {
  return Array.isArray(value)
    ? value.flatMap((item) =>
        typeof item === 'object' && item !== null
          ? [item as Record<string, unknown>]
          : [],
      )
    : [];
}

// The adapter parses every alias entry once through the one parser in
// NameScoping.ts. A plain string takes the owner default (world for items and
// actors, the owning room for scenery), so the returned DTO is canonical and no
// downstream reader re-parses an authored form. Malformed entries are skipped
// like variantTextOf()'s malformed blocks: the schema and content-ids own the
// report, and the adapter never throws.
function aliasEntries(
  value: unknown,
  defaultScope: NameScope,
): readonly ScopedAlias[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    const record = asRecord(entry);
    if (
      typeof entry !== 'string' &&
      (record === undefined || typeof record['name'] !== 'string')
    ) {
      return [];
    }
    try {
      return parseAliasEntry(entry, defaultScope);
    } catch {
      return [];
    }
  });
}

const WORLD_SCOPE: NameScope = { kind: 'world' };

// Card scenery is canonical room data: aliases are parsed once with the owning
// room as the default scope, and a malformed description falls back to '' like
// a room description, so the schema finding stays the only report. The
// transitional card shape identifies an entry by `name`; it is adapted under
// that identity until the content migration rewrites the cards, so no entry
// that passed the shared shape check is dropped. An entry with neither field
// fails that check and is not adapted.
function sceneryOf(room: {
  readonly id: string;
  readonly scenery?: unknown;
}): readonly SceneryDefinition[] {
  const roomScope: NameScope = { kind: 'room', roomIds: [text(room.id)] };
  return unpack(room.scenery).flatMap((entry) => {
    const id = text(entry['id'] ?? entry['name']);
    return id.length === 0
      ? []
      : {
          id,
          aliases: aliasEntries(entry['aliases'], roomScope),
          description: descriptionOf(entry['description']),
        };
  });
}

// The area that declares a card: the area definition for rooms.yaml, the
// card-level areaId for every other card kind. A card-level areaId is the short
// area key, so it is resolved against the declared area IDs. Stamped onto items
// and actors so `area`-scoped aliases know their home area
// (scoped-names-and-variants.md §3.1).
function declarationAreaIdOf(
  card: ParsedCardSet['cards'][number],
  declaredAreaIds: readonly string[],
): string | undefined {
  const definition = asRecord(card.data['definition']);
  const definitionId = definition?.['id'];
  if (typeof definitionId === 'string' && definitionId.length > 0) {
    return definitionId;
  }
  const areaId = card.data['areaId'];
  if (typeof areaId !== 'string' || areaId.length === 0) return undefined;
  if (declaredAreaIds.includes(areaId)) return areaId;
  const prefixed = `area-${areaId}`;
  return declaredAreaIds.includes(prefixed) ? prefixed : areaId;
}

function entriesOf(
  cards: ParsedCardSet,
  key: string,
  declaredAreaIds: readonly string[],
): readonly {
  readonly entry: Record<string, unknown>;
  readonly areaId?: string;
}[] {
  return cards.cards.flatMap((card) => {
    const areaId = declarationAreaIdOf(card, declaredAreaIds);
    return unpack(card.data[key]).map((entry) => ({
      entry,
      ...(areaId !== undefined && { areaId }),
    }));
  });
}

export function bundleOf(cards: ParsedCardSet): ContentBundle {
  const of = (key: string): readonly Record<string, unknown>[] =>
    cards.cards.flatMap((card) => unpack(card.data[key]));

  const rooms = of('rooms') as unknown as readonly RoomDefinition[];
  // Invalid startRoomIds are deliberately kept: the shared validator reports
  // them as findings instead of silently dropping the area.
  const areas = [
    ...of('areas'),
    ...cards.cards.flatMap((card) => {
      const definition = card.data['definition'];
      if (typeof definition !== 'object' || definition === null) return [];
      return {
        ...(definition as Record<string, unknown>),
        roomIds: unpack(card.data['rooms']).map((room) => text(room['id'])),
      };
    }),
  ] as unknown as readonly AreaDefinition[];
  const declaredAreaIds = areas.map((area) => area.id);

  const specTopics: readonly SpecTopic[] = of('topics').map((topic) => ({
    id: text(topic['id']),
    title: text(topic['title']),
    specReference: text(topic['specReference']),
    codeLocation: text(topic['codeLocation']),
    status: text(topic['status']) as SpecTopic['status'],
    evidence: text(topic['evidence']),
    roomIds: strings(topic['roomIds']),
    maxScore: number(topic['maxScore']),
  }));
  const specTopicCatalogue = {
    getById(id: string): SpecTopic | undefined {
      return specTopics.find((topic) => topic.id === id);
    },
    getByRoomId(roomId: string): readonly SpecTopic[] {
      return specTopics.filter((topic) => topic.roomIds.includes(roomId));
    },
  };

  // The one room-to-area mapping is areaPairForRoom, so the inverse lookup goes
  // through it instead of re-deriving area membership from roomIds.
  const bundle: ContentBundle = {
    worlds: catalogueOf(
      of('worlds')
        .map((world) => ({
          id: text(world['id']),
          name: text(world['name']),
          areaIds: strings(world['areaIds']),
          startAreaId: text(world['startAreaId']),
          lives: number(world['lives']),
        }))
        .filter(
          (world, index, all) =>
            all.findIndex((candidate) => candidate.id === world.id) === index,
        ) as unknown as readonly WorldDefinition[],
    ),
    areas: catalogueOf(
      areas.map((area) => ({
        id: text(area['id']),
        worldId: text(area['worldId']),
        name: text(area['name']),
        roomIds: strings(area['roomIds']),
        startRoomId: text(area['startRoomId']),
        lives: number(area['lives']),
      })) as unknown as readonly AreaDefinition[],
    ),
    rooms: catalogueOf(
      rooms.map((room) => ({
        id: text(room['id']),
        title: text(room['title']),
        description: descriptionOf(room['description']),
        exits: unpack(room['exits']).map((exit) => {
          const stateTextRecord = asRecord(exit['stateText']);
          const stateText =
            stateTextRecord === undefined ? undefined : { ...stateTextRecord };
          return {
            direction: text(exit['direction']),
            targetRoomId: text(exit['targetRoomId']),
            preconditions: unpack(exit['conditions']),
            // Preserve authored in-world denial prose only when the card supplies
            // a non-empty string; never materialise undefined or null.
            ...(typeof exit['blockedText'] === 'string' &&
              exit['blockedText'].trim().length > 0 && {
                blockedText: exit['blockedText'],
              }),
            // Preserve per-state location notes verbatim when the card supplies a
            // map; never invent values. Strict key/value validation is owned by S3.
            ...(stateText !== undefined &&
              Object.keys(stateText).length > 0 && { stateText }),
          };
        }) as unknown as RoomDefinition['exits'],
        entryEffects: unpack(
          room['entryEffects'],
        ) as unknown as RoomDefinition['entryEffects'],
        score: number(room['score']),
        // Omit the field when the card declares no scenery, so generated room
        // entries stay unchanged until a card opts in.
        ...(Array.isArray(room['scenery']) && { scenery: sceneryOf(room) }),
      })) as unknown as readonly RoomDefinition[],
    ),
    items: catalogueOf(
      entriesOf(cards, 'items', declaredAreaIds).map(
        ({ entry: item, areaId }) => {
          const useText = useTextOf(item['useText']);
          const interactionText = useTextOf(item['interactionText']);
          const refusalText = variantTextOf(item['refusalText']);
          const unlockText = variantTextOf(item['unlockText']);
          return {
            id: text(item['id']),
            name: text(item['name']),
            aliases: aliasEntries(item['aliases'], WORLD_SCOPE),
            ...(areaId !== undefined && { areaId }),
            portable: isTrue(item['portable']),
            description: descriptionOf(item['description']),
            initialRoom: text(item['initialRoom']),
            // Preserve the optional §5.2 refusal only when the card supplies a
            // plain string or a record whose variants is an array (including a
            // missing or non-string default, which the schema finding
            // reports); never materialise an explicit `undefined` under
            // exactOptionalPropertyTypes.
            ...(refusalText !== undefined && {
              refusalText: refusalText as string,
            }),
            ...(useText && { useText }),
            ...(interactionText && { interactionText }),
            // Preserve the optional §5.2 unlock success prose only when the card
            // supplies a plain string or a record whose variants is an array
            // (including a missing or non-string default, which the schema
            // finding reports); never materialise an explicit `undefined`
            // under exactOptionalPropertyTypes.
            ...(unlockText !== undefined && {
              unlockText: unlockText as string,
            }),
            // Copy the authored rows verbatim; omit the field when the card has
            // none so no value is invented under exactOptionalPropertyTypes.
            ...(Array.isArray(item['targetedUses']) && {
              targetedUses: item['targetedUses'],
            }),
            // Copy the authored put rows verbatim too; omit the field when the
            // card has none so no value is invented under
            // exactOptionalPropertyTypes (targeted-puts plan §4 Slice 1).
            ...(Array.isArray(item['targetedPuts']) && {
              targetedPuts: item['targetedPuts'],
            }),
            // §5.1 lock fields are copied only when the card supplies them;
            // never materialise undefined. The unlock key list keeps an explicit
            // [] because it declares a lock that accepts no key.
            ...((item['fixture'] === 'door' ||
              item['fixture'] === 'container') && {
              fixture: item['fixture'],
            }),
            ...(typeof item['lockable'] === 'boolean' && {
              lockable: item['lockable'],
            }),
            ...(typeof item['locked'] === 'boolean' && {
              locked: item['locked'],
            }),
            ...(Array.isArray(item['unlockedBy']) && {
              unlockedBy: item['unlockedBy'],
            }),
            // §5.1: copy the authored bare-unlock nudge verbatim and omit the
            // field when the card has none; never materialise an explicit
            // `undefined` under exactOptionalPropertyTypes.
            ...(typeof item['unlockNudge'] === 'string' && {
              unlockNudge: item['unlockNudge'],
            }),
            // The top-level marker is copied to the canonical item; a key under
            // authoring: never reaches this field (content-toolchain.md §5).
            ...(item['collection'] === 'duck' && {
              collection: 'duck' as const,
            }),
          };
        },
      ) as unknown as readonly ItemDefinition[],
    ),
    actors: catalogueOf(
      entriesOf(cards, 'actors', declaredAreaIds).map(
        ({ entry: actor, areaId }) => {
          return {
            id: text(actor['id']),
            aliases: aliasEntries(actor['aliases'], WORLD_SCOPE),
            initialStateId: text(actor['initialStateId']),
            ...(areaId !== undefined && { areaId }),
            // Copy the authored form verbatim and omit it when the card has none;
            // an authoring-only key never reaches this field (§2/§5).
            ...(typeof actor['displayName'] === 'string' && {
              displayName: actor['displayName'],
            }),
          };
        },
      ) as unknown as ContentBundle['actors']['all'],
    ),
    actorStates: catalogueOf(
      of('actorStates') as unknown as ContentBundle['actorStates']['all'],
    ),
    conversationTopics: catalogueOf(
      of(
        'conversationTopics',
      ) as unknown as ContentBundle['conversationTopics']['all'],
    ),
    nodes: catalogueOf(
      of('conversationNodes') as unknown as ContentBundle['nodes']['all'],
    ),
    quizzes: catalogueOf(
      of('quizzes') as unknown as ContentBundle['quizzes']['all'],
    ),
    questions: catalogueOf(
      of('questions').map((question) => ({
        id: text(question['id']),
        prompt: text(question['prompt']),
        options: Array.isArray(question['options'])
          ? question['options'].map((option: unknown) => optionTextOf(option))
          : [],
        correctOptionIds: numbers(question['correctOptionIds']),
        explanation: text(question['explanation']),
      })) as unknown as ContentBundle['questions']['all'],
    ),
    puzzles: catalogueOf(
      of('puzzles') as unknown as ContentBundle['puzzles']['all'],
    ),
    hazards: catalogueOf(
      of('hazards') as unknown as ContentBundle['hazards']['all'],
    ),
    hints: catalogueOf(
      of('hintSequences') as unknown as ContentBundle['hints']['all'],
    ),
    specTopics: {
      getById: specTopicCatalogue.getById,
      getByRoomId: specTopicCatalogue.getByRoomId,
      getByAreaId(worldId: string, areaId: string): readonly SpecTopic[] {
        return specTopics.filter((topic) =>
          topic.roomIds.some((roomId) => {
            const pair = areaPairForRoom(bundle, roomId);
            return pair?.worldId === worldId && pair?.areaId === areaId;
          }),
        );
      },
    },
  };
  return bundle;
}

// Owner label prefix to the card collection that declares it, so a generic
// variant finding names its owning card. Scenery lives inside its room card.
const OWNER_COLLECTIONS: Readonly<Record<string, string>> = {
  Room: 'rooms',
  Item: 'items',
  Topic: 'conversationTopics',
  Scenery: 'rooms',
};

function gateOf(problem: string): string {
  if (
    /Duplicate artifact ID|Duplicate object or NPC alias|exit targeting|invalid exit direction|move-player target|missing initialRoom|missing startRoomId|absent from the coverage index/u.test(
      problem,
    )
  ) {
    return 'content-ids';
  }
  if (
    /invalid score|exceeds its maxScore|no specReference|no evidence note/u.test(
      problem,
    )
  ) {
    return 'score-content';
  }
  return 'world-graph';
}

export function sharedFindings(
  cards: ParsedCardSet,
  options: ValidationOptions,
): readonly Finding[] {
  const bundle = bundleOf(cards);
  if (bundle.rooms.all.length === 0) return [];
  const ids = coverageIds(options);
  const problems = validateContent(bundle, ids.length > 0 ? ids : undefined);
  const path = cards.cards[0]?.path ?? '';
  // A definition-only fragment with no declared world is not a whole graph;
  // its start is audited only when the world owned by that area exists.
  const audited = new Set(
    auditedAreaLikes(cards).map((area) => asText(area.data['id'])),
  );
  const shapeProblems = [
    ...interactionShapeProblems(
      cards.cards.flatMap((card) => unpack(card.data['rooms'])),
    ),
    ...variantTextProblems(
      bundle.rooms.all,
      bundle.items.all,
      bundle.conversationTopics.all,
    ),
  ];
  // The authoring-computed condition set is subtracted from the boot copy,
  // exactly as shape problems are, so content-ids stays the single report.
  const conditionProblemSet = new Set(
    variantConditionProblems(
      bundle.rooms.all,
      bundle.items.all,
      bundle.conversationTopics.all,
      conditionTargetsOf(bundle),
    ).map((problem) => problem.message),
  );
  const pathOf = (collectionKey: string, id: string): string | undefined =>
    cards.cards.find((card) =>
      unpack(card.data[collectionKey]).some(
        (entry) =>
          asText(entry['id']) === id ||
          unpack(entry['scenery']).some((child) => asText(child['id']) === id),
      ),
    )?.path;
  const shapeProblemSet = new Set(shapeProblems);
  // The content-ids gate already reports every alias problem once, so the same
  // messages are subtracted from this boot copy exactly like shape problems.
  // aliasOwners() is the shared owner list, scenery included.
  const declaredRoomIds = new Set(bundle.rooms.all.map((room) => room.id));
  const aliasMessages = scopedAliasProblems(
    aliasOwners(bundle),
    declaredRoomIds,
  ).map((problem) => problem.message);
  const aliasProblemSet = new Set(aliasMessages);
  return [
    ...problems
      // The alias gate is the single report of its warnings; this boot copy
      // mirrors errors only, so a warning is neither duplicated nor promoted.
      .filter((problem) => problem.level !== 'warning')
      .filter((problem) => !aliasProblemSet.has(problem.message))
      .filter((problem) => !problem.message.includes('declares no rooms'))
      .filter((problem) => !shapeProblemSet.has(problem.message))
      .filter((problem) => !conditionProblemSet.has(problem.message))
      .filter((problem) => {
        const id = /^Area '([^']+)' has a missing startRoomId/u.exec(
          problem.message,
        )?.[1];
        return id === undefined || audited.has(id);
      })
      .map((problem) => {
        const id = /'([^']+)'/u.exec(problem.message)?.[1] ?? 'bundle';
        return finding(path, id, problem.message, gateOf(problem.message));
      }),
    ...shapeProblems.map((problem) => {
      const match = /^(Room|Item|Topic|Scenery) '([^']+)'/u.exec(problem);
      const id = match?.[2] ?? 'bundle';
      const ownerPath = pathOf(
        OWNER_COLLECTIONS[match?.[1] ?? ''] ?? 'rooms',
        id,
      );
      return finding(ownerPath ?? path, id, problem, 'shape');
    }),
  ];
}
