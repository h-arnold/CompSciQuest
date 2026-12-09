// Condition shape and reference validation from conditional-text.md
// §Validation and shared-rules.md §3. One exhaustive checker validates a
// variant `when` against caller-supplied target catalogues, so the
// content-ids gate at authoring and validateContent() at boot report the
// same defects with the same messages. Flag production stays with the
// flag-graph gate; this owner only checks shape and ID resolution.
import type { ContentBundle } from '../../content/ContentBundle';
import type { SpecTopicCatalogue } from '../scoring/SpecTopicCatalogue';

// The ID spaces a condition can name. `specTopics` stays a catalogue rather
// than an enumerated set: that catalogue exposes no `all`, so membership is
// a getById() test and a declared topic referenced by no room or area still
// resolves. `areaWorlds` maps each area ID to its declaring world.
export interface ConditionTargets {
  readonly items: ReadonlySet<string>;
  readonly rooms: ReadonlySet<string>;
  readonly worlds: ReadonlySet<string>;
  readonly areaWorlds: ReadonlyMap<string, string>;
  readonly actors: ReadonlySet<string>;
  readonly actorStates: ReadonlySet<string>;
  readonly nodes: ReadonlySet<string>;
  readonly puzzles: ReadonlySet<string>;
  readonly quizzes: ReadonlySet<string>;
  readonly specTopics: SpecTopicCatalogue;
}

function idsOf(catalogue: {
  readonly all: readonly { readonly id: string }[];
}): ReadonlySet<string> {
  return new Set(catalogue.all.map((entry) => entry.id));
}

// Derives the target catalogues from a bundle, so a definition-only area is
// included exactly as the boot bundle declares it.
export function conditionTargetsOf(bundle: ContentBundle): ConditionTargets {
  return {
    items: idsOf(bundle.items),
    rooms: idsOf(bundle.rooms),
    worlds: idsOf(bundle.worlds),
    areaWorlds: new Map(
      bundle.areas.all.map((area) => [area.id, area.worldId] as const),
    ),
    actors: idsOf(bundle.actors),
    actorStates: idsOf(bundle.actorStates),
    nodes: idsOf(bundle.nodes),
    puzzles: idsOf(bundle.puzzles),
    quizzes: idsOf(bundle.quizzes),
    specTopics: bundle.specTopics,
  };
}

function asRecord(
  value: unknown,
): Readonly<Record<string, unknown>> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Readonly<Record<string, unknown>>)
    : undefined;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function displayOf(value: unknown): string {
  return typeof value === 'string' ? value : String(value);
}

function extraKeyProblems(
  record: Readonly<Record<string, unknown>>,
  kind: string,
  allowed: readonly string[],
  owner: string,
  problems: string[],
): void {
  const allowedKeys = new Set(['kind', ...allowed]);
  for (const key of Object.keys(record)) {
    if (!allowedKeys.has(key)) {
      problems.push(
        `${owner}: condition kind '${kind}' has extra key '${key}'`,
      );
    }
  }
}

function memberProblems(
  record: Readonly<Record<string, unknown>>,
  field: string,
  members: ReadonlySet<string>,
  prefix: string,
  tail: string,
  owner: string,
  problems: string[],
): void {
  const value: unknown = record[field];
  if (typeof value !== 'string' || !members.has(value)) {
    problems.push(`${owner}: ${prefix} '${displayOf(value)}' ${tail}`);
  }
}

function checkInArea(
  record: Readonly<Record<string, unknown>>,
  targets: ConditionTargets,
  owner: string,
  problems: string[],
): void {
  extraKeyProblems(record, 'in-area', ['worldId', 'areaId'], owner, problems);
  const worldId: unknown = record['worldId'];
  const areaId: unknown = record['areaId'];
  const worldKnown = typeof worldId === 'string' && targets.worlds.has(worldId);
  if (!worldKnown) {
    problems.push(
      `${owner}: in-area worldId '${displayOf(worldId)}' is not a declared world`,
    );
  }
  if (typeof areaId !== 'string' || areaId.length === 0) {
    problems.push(`${owner}: in-area areaId must be a non-empty string`);
  } else if (worldKnown && targets.areaWorlds.get(areaId) !== worldId) {
    problems.push(
      `${owner}: in-area areaId '${areaId}' is not an area in world '${displayOf(worldId)}'`,
    );
  }
}

function checkTopicComplete(
  record: Readonly<Record<string, unknown>>,
  targets: ConditionTargets,
  owner: string,
  problems: string[],
): void {
  extraKeyProblems(record, 'topic-complete', ['topicId'], owner, problems);
  const topicId: unknown = record['topicId'];
  if (
    typeof topicId !== 'string' ||
    topicId.length === 0 ||
    targets.specTopics.getById(topicId) === undefined
  ) {
    problems.push(
      `${owner}: topic-complete topicId '${displayOf(topicId)}' is not a declared spec topic`,
    );
  }
}

function checkCounterAtLeast(
  record: Readonly<Record<string, unknown>>,
  owner: string,
  problems: string[],
): void {
  extraKeyProblems(
    record,
    'counter-at-least',
    ['key', 'value'],
    owner,
    problems,
  );
  if (!isNonEmptyString(record['key'])) {
    problems.push(`${owner}: counter-at-least key must be a non-empty string`);
  }
  const value: unknown = record['value'];
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    problems.push(`${owner}: counter-at-least value must be a finite number`);
  }
}

function checkComposite(
  record: Readonly<Record<string, unknown>>,
  kind: string,
  targets: ConditionTargets,
  owner: string,
  problems: string[],
): void {
  extraKeyProblems(record, kind, ['of'], owner, problems);
  const of: unknown = record['of'];
  if (!Array.isArray(of) || of.length === 0) {
    problems.push(
      `${owner}: ${kind} of must be a non-empty array of conditions`,
    );
    return;
  }
  for (const child of of) {
    checkCondition(child, targets, owner, problems);
  }
}

function checkNot(
  record: Readonly<Record<string, unknown>>,
  targets: ConditionTargets,
  owner: string,
  problems: string[],
): void {
  extraKeyProblems(record, 'not', ['of'], owner, problems);
  const inner: unknown = record['of'];
  if (asRecord(inner) === undefined) {
    problems.push(`${owner}: not of must be a condition object`);
    return;
  }
  checkCondition(inner, targets, owner, problems);
}

function checkCondition(
  condition: unknown,
  targets: ConditionTargets,
  owner: string,
  problems: string[],
): void {
  const record = asRecord(condition);
  if (record === undefined) {
    problems.push(`${owner}: condition must be an object with a kind`);
    return;
  }
  const kindValue: unknown = record['kind'];
  if (typeof kindValue !== 'string' || kindValue.length === 0) {
    problems.push(`${owner}: condition kind must be a non-empty string`);
    return;
  }
  const kind = kindValue;
  switch (kind) {
    case 'flag-set': {
      extraKeyProblems(record, kind, ['flag'], owner, problems);
      if (!isNonEmptyString(record['flag'])) {
        problems.push(`${owner}: flag-set flag must be a non-empty string`);
      }
      return;
    }
    case 'has-item': {
      extraKeyProblems(record, kind, ['itemId'], owner, problems);
      memberProblems(
        record,
        'itemId',
        targets.items,
        'has-item itemId',
        'is not a declared item',
        owner,
        problems,
      );
      return;
    }
    case 'item-open':
    case 'item-unlocked': {
      // Same target check as has-item: the item ID must be declared.
      extraKeyProblems(record, kind, ['itemId'], owner, problems);
      memberProblems(
        record,
        'itemId',
        targets.items,
        `${kind} itemId`,
        'is not a declared item',
        owner,
        problems,
      );
      return;
    }
    case 'visited-room':
    case 'in-room': {
      extraKeyProblems(record, kind, ['roomId'], owner, problems);
      memberProblems(
        record,
        'roomId',
        targets.rooms,
        `${kind} roomId`,
        'is not a declared room',
        owner,
        problems,
      );
      return;
    }
    case 'in-area': {
      checkInArea(record, targets, owner, problems);
      return;
    }
    case 'topic-complete': {
      checkTopicComplete(record, targets, owner, problems);
      return;
    }
    case 'npc-knows': {
      extraKeyProblems(record, kind, ['actorId', 'topicId'], owner, problems);
      memberProblems(
        record,
        'actorId',
        targets.actors,
        'npc-knows actorId',
        'is not a declared actor',
        owner,
        problems,
      );
      // knownTopics is an open namespace (spec and conversation topics), so
      // topicId is a non-empty string only, with no registry lookup.
      if (!isNonEmptyString(record['topicId'])) {
        problems.push(`${owner}: npc-knows topicId must be a non-empty string`);
      }
      return;
    }
    case 'actor-state': {
      extraKeyProblems(record, kind, ['actorId', 'stateId'], owner, problems);
      memberProblems(
        record,
        'actorId',
        targets.actors,
        'actor-state actorId',
        'is not a declared actor',
        owner,
        problems,
      );
      // The flat catalogue declares no actor ownership for a state.
      memberProblems(
        record,
        'stateId',
        targets.actorStates,
        'actor-state stateId',
        'is not a declared actor state',
        owner,
        problems,
      );
      return;
    }
    case 'in-node': {
      extraKeyProblems(record, kind, ['actorId', 'nodeId'], owner, problems);
      memberProblems(
        record,
        'actorId',
        targets.actors,
        'in-node actorId',
        'is not a declared actor',
        owner,
        problems,
      );
      memberProblems(
        record,
        'nodeId',
        targets.nodes,
        'in-node nodeId',
        'is not a declared conversation node',
        owner,
        problems,
      );
      return;
    }
    case 'puzzle-solved': {
      extraKeyProblems(record, kind, ['puzzleId'], owner, problems);
      memberProblems(
        record,
        'puzzleId',
        targets.puzzles,
        'puzzle-solved puzzleId',
        'is not a declared puzzle',
        owner,
        problems,
      );
      return;
    }
    case 'quiz-passed': {
      extraKeyProblems(record, kind, ['quizId'], owner, problems);
      memberProblems(
        record,
        'quizId',
        targets.quizzes,
        'quiz-passed quizId',
        'is not a declared quiz',
        owner,
        problems,
      );
      return;
    }
    case 'counter-at-least': {
      checkCounterAtLeast(record, owner, problems);
      return;
    }
    case 'all':
    case 'any': {
      checkComposite(record, kind, targets, owner, problems);
      return;
    }
    case 'not': {
      checkNot(record, targets, owner, problems);
      return;
    }
    default: {
      problems.push(`${owner}: unknown condition kind '${kind}'`);
      return;
    }
  }
}

// Validates one condition value and returns one problem string per defect,
// each prefixed with the caller-supplied owner label so authoring and boot
// messages stay identical.
export function conditionProblems(
  condition: unknown,
  targets: ConditionTargets,
  owner: string,
): readonly string[] {
  const problems: string[] = [];
  checkCondition(condition, targets, owner, problems);
  return problems;
}
