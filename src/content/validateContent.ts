// Canonical signature from application-and-ui.md §3.3. The optional coverage
// argument is a test-owned injection seam: the declared spec-topic IDs are
// supplied as data. The one-argument boot-time signature is unchanged.
import { scopedAliasProblems } from '../core/commands/NameScoping.ts';
import { hazardContentFindings } from '../core/hazards/HazardValidation.ts';
import { isLocationState } from '../core/locations/LocationState.ts';
import { puzzleGraphFindings } from '../core/puzzles/PuzzleGraph.ts';
import { conditionTargetsOf } from '../core/rules/ConditionValidation.ts';
import type { SpecTopic } from '../core/scoring/SpecTopic';
import type { Direction } from '../types/domain';
import type { Catalogue } from './Catalogue';
import { variantsOf } from './ConditionalText.ts';
import type { ContentBundle } from './ContentBundle';
import { selfVisitProblems } from './SelfVisit.ts';
import {
  variantConditionProblems,
  variantTextProblems,
} from './VariantTextValidation.ts';

// Runtime mirror of the canonical eight-value Direction union in
// architecture.md §7; this is a value set, not a second type declaration.
const DIRECTIONS = new Set<Direction>([
  'north',
  'south',
  'east',
  'west',
  'up',
  'down',
  'in',
  'out',
]);

// `hazard-content` and `puzzle-graph` have runtime mirrors below. The
// remaining three gates are enforced by their own mechanics code.
export const DEFERRED_GATES = [
  'quiz-content',
  'hint-content',
  'npc-content',
] as const;

interface Identified {
  readonly id: string;
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

function isNonBlank(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

// One alias entry: a plain string or an object with a non-blank name. Scope
// meaning is owned by the one parser in NameScoping.
function aliasEntryProblems(label: string, value: unknown): readonly string[] {
  if (typeof value === 'string') {
    return value.trim().length > 0
      ? []
      : [`${label} scenery alias must be a non-empty string`];
  }
  const entry = asRecord(value);
  return entry !== undefined && isNonBlank(entry['name'])
    ? []
    : [
        `${label} scenery alias must be a non-empty string or an object with a name`,
      ];
}

function aliasProblemsOf(label: string, aliases: unknown): readonly string[] {
  return Array.isArray(aliases)
    ? aliases.flatMap((entry) => aliasEntryProblems(label, entry))
    : [`${label} scenery aliases must be an array`];
}

// A covered text field is a plain string or a block carrying a string default
// and a variants array; block blankness stays with VariantTextValidation.
function isConditionalTextValue(value: unknown): boolean {
  if (typeof value === 'string') return value.trim().length > 0;
  const block = asRecord(value);
  return (
    block !== undefined &&
    typeof block['default'] === 'string' &&
    Array.isArray(block['variants'])
  );
}

function sceneryEntryProblems(
  label: string,
  value: unknown,
): readonly string[] {
  const entry = asRecord(value);
  if (entry === undefined) return [`${label} scenery entry must be an object`];
  const problems: string[] = [];
  // The canonical entry is identified by `id`; the pre-migration card shape
  // used `name`, still accepted until the content migration lands.
  if (!isNonBlank(entry['id'] ?? entry['name'])) {
    problems.push(`${label} scenery id or name must be a non-blank string`);
  }
  if (!isConditionalTextValue(entry['description'])) {
    problems.push(
      `${label} scenery description must be a non-blank string or a variant block`,
    );
  }
  problems.push(
    ...(entry['aliases'] === undefined
      ? []
      : aliasProblemsOf(label, entry['aliases'])),
  );
  return problems;
}

function sceneryProblems(label: string, scenery: unknown): readonly string[] {
  return Array.isArray(scenery)
    ? scenery.flatMap((entry) => sceneryEntryProblems(label, entry))
    : [`${label} scenery must be an array`];
}

function interactionProblems(label: string, value: unknown): readonly string[] {
  const interaction = asRecord(value);
  if (interaction === undefined)
    return [`${label} interaction must be an object`];
  const problems: string[] = [];
  if ('itemId' in interaction && !isNonBlank(interaction['itemId'])) {
    problems.push(`${label} interaction itemId must be a non-empty string`);
  }
  if (
    interaction['kind'] === 'examine' &&
    ('itemId' in interaction || 'item' in interaction)
  ) {
    problems.push(
      `${label} EXAMINE interaction must omit its acting item: an EXAMINE interaction must omit its item field`,
    );
  }
  return problems;
}

function isDirection(value: string): value is Direction {
  return DIRECTIONS.has(value as Direction);
}

function italicDirectionTokens(description: string): readonly string[] {
  const tokens: string[] = [];
  // Single-delimiter italic spans only; ignore bold (**...** / __...__).
  const pattern = /(?<![*_])([*_])([^*_\n]+)\1(?![*_])/gu;
  for (const match of description.matchAll(pattern)) {
    const content = match[2]?.trim().toLowerCase();
    if (content !== undefined && isDirection(content)) {
      tokens.push(content);
    }
  }
  return tokens;
}

function declaredDirectionsOf(exits: readonly unknown[]): ReadonlySet<string> {
  const directions = new Set<string>();
  for (const exitValue of exits) {
    const exit = asRecord(exitValue);
    const direction = exit?.['direction'];
    if (typeof direction === 'string') {
      directions.add(direction.toLowerCase());
    }
  }
  return directions;
}

function undeclaredItalicDirectionProblems(
  roomLabel: string,
  description: unknown,
  declaredDirections: ReadonlySet<string>,
): readonly string[] {
  // Every string a room description can render is walked: a plain string,
  // a block default and each variant text, with tokens deduplicated across
  // the field so one token reports once.
  const texts: string[] = [];
  if (typeof description === 'string') {
    texts.push(description);
  } else {
    const record = asRecord(description);
    const fallback: unknown = record?.['default'];
    if (typeof fallback === 'string') texts.push(fallback);
    for (const variant of variantsOf(description)) {
      texts.push(variant.text);
    }
  }
  const problems: string[] = [];
  const reported = new Set<string>();
  for (const text of texts) {
    for (const token of italicDirectionTokens(text)) {
      if (declaredDirections.has(token) || reported.has(token)) continue;
      reported.add(token);
      problems.push(
        `${roomLabel} description contains italic direction '${token}' but no '${token}' exit is declared`,
      );
    }
  }
  return problems;
}

function stateTextProblems(
  roomLabel: string,
  directionLabel: string,
  stateText: unknown,
): readonly string[] {
  const record = asRecord(stateText);
  if (record === undefined) {
    return [`${roomLabel} exit ${directionLabel} stateText must be an object`];
  }
  const problems: string[] = [];
  for (const [key, value] of Object.entries(record)) {
    if (!isLocationState(key)) {
      problems.push(
        `${roomLabel} exit ${directionLabel} has unknown stateText key '${key}'`,
      );
    }
    if (typeof value !== 'string' || value.trim().length === 0) {
      problems.push(
        `${roomLabel} exit ${directionLabel} stateText '${key}' must be a non-empty string`,
      );
    }
  }
  return problems;
}

function directionLabelOf(exit: Record<string, unknown>): string {
  const direction: unknown = exit['direction'];
  return typeof direction === 'string' && direction.trim().length > 0
    ? `'${direction}'`
    : '(unknown direction)';
}

function exitStateTextProblems(
  roomLabel: string,
  exits: readonly unknown[],
): readonly string[] {
  const problems: string[] = [];
  for (const exitValue of exits) {
    const exit = asRecord(exitValue);
    if (exit === undefined || !('stateText' in exit)) continue;
    problems.push(
      ...stateTextProblems(
        roomLabel,
        directionLabelOf(exit),
        exit['stateText'],
      ),
    );
  }
  return problems;
}

// Exit preconditions are read under their bundle name, falling back to the
// raw-card name so the authoring adapter reports the same finding.
function exitSelfVisitProblems(
  roomLabel: string,
  roomId: string,
  exits: readonly unknown[],
): readonly string[] {
  const problems: string[] = [];
  for (const exitValue of exits) {
    const exit = asRecord(exitValue);
    if (exit === undefined) continue;
    const conditions: unknown = exit['preconditions'] ?? exit['conditions'];
    if (!Array.isArray(conditions)) continue;
    const label = `${roomLabel} exit ${directionLabelOf(exit)} precondition`;
    for (const condition of conditions) {
      problems.push(...selfVisitProblems(condition, roomId, label));
    }
  }
  return problems;
}

// One room identity for every room-label walk. The authoring adapter
// coerces a missing, empty or non-string room id to '', while raw cards
// keep their authored value, so deriving the label in this one place with
// the shared 'unknown-room' fallback keeps the raw-card and bundle label
// strings identical and the authoring subtraction in sharedFindings()
// working.
function roomIdentityOf(room: Readonly<Record<string, unknown>>): {
  readonly id: string;
  readonly label: string;
} {
  const rawId: unknown = room['id'];
  const id =
    typeof rawId === 'string' && rawId.length > 0 ? rawId : 'unknown-room';
  return { id, label: `Room '${id}'` };
}

// One shared room-exit shape check for the runtime bundle and the authoring
// adapter. It reports invalid per-state notes and undeclared italic direction
// tokens as shape findings; it never mutates its input.
export function roomExitProblems(rooms: readonly unknown[]): readonly string[] {
  return rooms.flatMap((value) => {
    const room = asRecord(value);
    if (room === undefined) return [];
    const identity = roomIdentityOf(room);
    const exitsValue = room['exits'];
    const exits = Array.isArray(exitsValue) ? exitsValue : [];
    const declaredDirections = declaredDirectionsOf(exits);
    return [
      ...undeclaredItalicDirectionProblems(
        identity.label,
        room['description'],
        declaredDirections,
      ),
      ...exitSelfVisitProblems(identity.label, identity.id, exits),
      ...exitStateTextProblems(identity.label, exits),
    ];
  });
}

// One shared interaction/scenery shape check for the runtime bundle and the
// authoring adapter. Target-reference existence stays with `referenceProblems()`;
// this function only inspects local shape and never mutates its input.
export function interactionShapeProblems(
  rooms: readonly unknown[],
): readonly string[] {
  return [
    ...rooms.flatMap((value) => {
      const room = asRecord(value);
      if (room === undefined) return [];
      const label = roomIdentityOf(room).label;
      const problems = [
        ...(room['scenery'] === undefined
          ? []
          : sceneryProblems(label, room['scenery'])),
      ];
      const interactions = room['interactions'];
      if (interactions === undefined) return problems;
      if (!Array.isArray(interactions)) {
        return [...problems, `${label} interactions must be an array`];
      }
      return [
        ...problems,
        ...interactions.flatMap((entry) => interactionProblems(label, entry)),
      ];
    }),
    ...roomExitProblems(rooms),
  ];
}

function repeated(values: readonly string[]): readonly string[] {
  const seen = new Set<string>();
  const repeats = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) {
      repeats.add(value);
    }
    seen.add(value);
  }
  return [...repeats];
}

function catalogueIds(bundle: ContentBundle): readonly string[] {
  const catalogues: readonly Catalogue<Identified>[] = [
    bundle.worlds,
    bundle.areas,
    bundle.rooms,
    bundle.items,
    bundle.actors,
    bundle.actorStates,
    bundle.conversationTopics,
    bundle.nodes,
    bundle.quizzes,
    bundle.questions,
    bundle.puzzles,
    bundle.hazards,
    bundle.hints,
  ];
  return catalogues.flatMap((catalogue) =>
    repeated(catalogue.all.map((entry) => entry.id)).map(
      (id) => `Duplicate artifact ID '${id}' in a content catalogue`,
    ),
  );
}

// Runtime mirror of the content-ids alias identity rule: article-led aliases
// never match as written (policy A), exact repeats collide, and symmetric
// full-name equivalents collide within one scope. The rule itself lives in
// NameScoping.ts, so authoring and boot cannot drift.
function aliasProblems(bundle: ContentBundle): readonly string[] {
  return scopedAliasProblems(
    [...bundle.items.all, ...bundle.actors.all].map((entry) => ({
      aliases: entry.aliases,
      ...(entry.areaId !== undefined && { areaId: entry.areaId }),
    })),
  ).map((problem) => problem.message);
}

function roomReferenceProblems(
  bundle: ContentBundle,
  roomIds: ReadonlySet<string>,
): readonly string[] {
  const problems: string[] = [];
  for (const room of bundle.rooms.all) {
    for (const exit of room.exits) {
      if (!roomIds.has(exit.targetRoomId)) {
        problems.push(
          `Room '${room.id}' has an exit targeting missing room '${exit.targetRoomId}'`,
        );
      }
      if (!DIRECTIONS.has(exit.direction)) {
        problems.push(
          `Room '${room.id}' has an invalid exit direction '${String(exit.direction)}'`,
        );
      }
    }
    for (const effect of room.entryEffects) {
      if (effect.kind === 'move-player' && !roomIds.has(effect.roomId)) {
        problems.push(
          `Room '${room.id}' has a move-player target '${effect.roomId}' that is not a room`,
        );
      }
    }
  }
  return problems;
}

function ownerProblems(
  bundle: ContentBundle,
  roomIds: ReadonlySet<string>,
): readonly string[] {
  const problems: string[] = [];
  // storage-schema.md §3.3(1): an item's initial owner may be a declared room
  // or a declared non-portable item fixture (content-ids mirror, D5/V1).
  const fixtureIds = new Set(
    bundle.items.all
      .filter((item) => item.portable === false)
      .map((item) => item.id),
  );
  for (const item of bundle.items.all) {
    if (!roomIds.has(item.initialRoom) && !fixtureIds.has(item.initialRoom)) {
      problems.push(
        `Item '${item.id}' has a missing initialRoom '${item.initialRoom}'`,
      );
    }
  }
  for (const area of bundle.areas.all) {
    if (!roomIds.has(area.startRoomId)) {
      problems.push(
        `Area '${area.id}' has a missing startRoomId '${area.startRoomId}'`,
      );
    }
  }
  return problems;
}

function referenceProblems(bundle: ContentBundle): readonly string[] {
  const roomIds = new Set(bundle.rooms.all.map((room) => room.id));
  const noRooms =
    bundle.rooms.all.length === 0 ? ['Content bundle declares no rooms'] : [];
  return [
    ...noRooms,
    ...roomReferenceProblems(bundle, roomIds),
    ...ownerProblems(bundle, roomIds),
  ];
}

// SpecTopicCatalogue has no `all`, so topics are enumerated through the rooms
// and areas that index them, plus any IDs supplied by the injected coverage
// list, and deduplicated by canonical ID.
function specTopicsOf(
  bundle: ContentBundle,
  coverage?: readonly string[],
): readonly SpecTopic[] {
  const found: SpecTopic[] = [];
  const collect = (topics: readonly SpecTopic[]): void => {
    for (const topic of topics) {
      if (found.every((known) => known.id !== topic.id)) {
        found.push(topic);
      }
    }
  };
  for (const room of bundle.rooms.all) {
    collect(bundle.specTopics.getByRoomId(room.id));
  }
  for (const area of bundle.areas.all) {
    collect(bundle.specTopics.getByAreaId(area.worldId, area.id));
  }
  if (coverage !== undefined) {
    for (const id of coverage) {
      const topic = bundle.specTopics.getById(id);
      if (topic !== undefined) {
        collect([topic]);
      }
    }
  }
  return found;
}

function scoreValidityProblems(bundle: ContentBundle): readonly string[] {
  const problems: string[] = [];
  const checkScore = (kind: string, id: string, score: number): void => {
    if (!Number.isSafeInteger(score) || score < 0) {
      problems.push(
        `${kind} '${id}' declares an invalid score ${String(score)}`,
      );
    }
  };
  for (const room of bundle.rooms.all) {
    checkScore('Room', room.id, room.score);
  }
  for (const puzzle of bundle.puzzles.all) {
    checkScore('Puzzle', puzzle.id, puzzle.score);
  }
  for (const quiz of bundle.quizzes.all) {
    checkScore('Quiz', quiz.id, quiz.score);
  }
  return problems;
}

function budgetProblems(
  bundle: ContentBundle,
  topics: readonly SpecTopic[],
): readonly string[] {
  const problems: string[] = [];
  for (const topic of topics) {
    let total = 0;
    for (const roomId of topic.roomIds) {
      total += bundle.rooms.getById(roomId)?.score ?? 0;
    }
    for (const puzzle of bundle.puzzles.all) {
      if (puzzle.topicId === topic.id) {
        total += puzzle.score;
      }
    }
    for (const quiz of bundle.quizzes.all) {
      if (quiz.topicId === topic.id) {
        total += quiz.score;
      }
    }
    if (total > topic.maxScore) {
      problems.push(
        `Spec topic '${topic.id}' score total ${total} exceeds its maxScore ${topic.maxScore}`,
      );
    }
  }
  return problems;
}

function coverageProblems(
  topics: readonly SpecTopic[],
  coverage: readonly string[],
): readonly string[] {
  const problems: string[] = [];
  for (const topic of topics) {
    if (!coverage.includes(topic.id)) {
      problems.push(
        `Spec topic '${topic.id}' is absent from the coverage index`,
      );
    }
    if (topic.specReference.trim().length === 0) {
      problems.push(`Spec topic '${topic.id}' has no specReference`);
    }
    if (topic.evidence.trim().length === 0) {
      problems.push(`Spec topic '${topic.id}' has no evidence note`);
    }
  }
  return problems;
}

export function validateContent(
  bundle: ContentBundle,
  coverage?: readonly string[],
): readonly string[] {
  const topics = specTopicsOf(bundle, coverage);
  // An omitted list falls back to the IDs this validator can enumerate, so the
  // coverage gate still checks references and evidence in the one-arg boot form.
  const coverageIds = coverage ?? topics.map((topic) => topic.id);
  return [
    ...catalogueIds(bundle),
    ...aliasProblems(bundle),
    ...referenceProblems(bundle),
    ...scoreValidityProblems(bundle),
    ...budgetProblems(bundle, topics),
    ...coverageProblems(topics, coverageIds),
    ...hazardContentFindings(bundle),
    ...puzzleGraphFindings(bundle),
    ...interactionShapeProblems(bundle.rooms.all),
    ...variantTextProblems(
      bundle.rooms.all,
      bundle.items.all,
      bundle.conversationTopics.all,
    ),
    ...variantConditionProblems(
      bundle.rooms.all,
      bundle.items.all,
      bundle.conversationTopics.all,
      conditionTargetsOf(bundle),
    ).map((problem) => problem.message),
  ];
}
