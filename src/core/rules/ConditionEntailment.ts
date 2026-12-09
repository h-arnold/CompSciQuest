// Condition entailment and exclusivity from conditional-text.md §Validation.
// One reasoner serves variant shadowing (later `when` entails an earlier one)
// and the npc-content T5 overlap proof, so both gates compare conditions the
// same way. It is total over unknown input: a non-record condition reads as
// an empty record and entails nothing.
function asRecord(
  value: unknown,
): Readonly<Record<string, unknown>> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Readonly<Record<string, unknown>>)
    : undefined;
}

function recordOf(value: unknown): Readonly<Record<string, unknown>> {
  return asRecord(value) ?? {};
}

function textOf(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function numberOf(value: unknown): number {
  return typeof value === 'number' ? value : NaN;
}

function kindOf(condition: Readonly<Record<string, unknown>>): string {
  return textOf(condition['kind']);
}

function childrenOf(
  condition: Readonly<Record<string, unknown>>,
): readonly Readonly<Record<string, unknown>>[] {
  const of: unknown = condition['of'];
  if (!Array.isArray(of)) return [];
  const children: Readonly<Record<string, unknown>>[] = [];
  for (const child of of) {
    const record = asRecord(child);
    if (record !== undefined) children.push(record);
  }
  return children;
}

function unwrapDoubleNot(
  condition: unknown,
): Readonly<Record<string, unknown>> {
  let current = recordOf(condition);
  while (kindOf(current) === 'not') {
    const inner = asRecord(current['of']);
    if (inner === undefined || kindOf(inner) !== 'not') return current;
    const innerInner = asRecord(inner['of']);
    if (innerInner === undefined) return current;
    current = innerInner;
  }
  return current;
}

function isAlwaysFalse(condition: Readonly<Record<string, unknown>>): boolean {
  const kind = kindOf(condition);
  if (kind === 'not') {
    const inner = asRecord(condition['of']);
    return inner !== undefined && isAlwaysTrue(inner);
  }
  if (kind === 'all') {
    return childrenOf(condition).some((child) => isAlwaysFalse(child));
  }
  if (kind === 'any') {
    return childrenOf(condition).every((child) => isAlwaysFalse(child));
  }
  return false;
}

function isAlwaysTrue(condition: Readonly<Record<string, unknown>>): boolean {
  const kind = kindOf(condition);
  if (kind === 'not') {
    const inner = asRecord(condition['of']);
    return inner !== undefined && isAlwaysFalse(inner);
  }
  if (kind === 'all') {
    return childrenOf(condition).every((child) => isAlwaysTrue(child));
  }
  if (kind === 'any') {
    return childrenOf(condition).some((child) => isAlwaysTrue(child));
  }
  return false;
}

// The comparable literal identity of a condition, or undefined when the kind
// carries no single literal key. `topic-complete` joins the covered literals
// so a `not topic-complete:X` complement is provable (npcs.md §10.1).
export function literalKey(condition: unknown): string | undefined {
  const record = recordOf(condition);
  switch (kindOf(record)) {
    case 'flag-set': {
      return `flag-set:${textOf(record['flag'])}`;
    }
    case 'has-item': {
      return `has-item:${textOf(record['itemId'])}`;
    }
    case 'item-open': {
      return `item-open:${textOf(record['itemId'])}`;
    }
    case 'item-unlocked': {
      return `item-unlocked:${textOf(record['itemId'])}`;
    }
    case 'visited-room': {
      return `visited-room:${textOf(record['roomId'])}`;
    }
    case 'in-room': {
      return `in-room:${textOf(record['roomId'])}`;
    }
    case 'in-area': {
      return `in-area:${textOf(record['worldId'])}:${textOf(record['areaId'])}`;
    }
    case 'topic-complete': {
      return `topic-complete:${textOf(record['topicId'])}`;
    }
    case 'npc-knows': {
      return `npc-knows:${textOf(record['actorId'])}:${textOf(record['topicId'])}`;
    }
    case 'actor-state': {
      return `actor-state:${textOf(record['actorId'])}:${textOf(record['stateId'])}`;
    }
    case 'in-node': {
      return `in-node:${textOf(record['actorId'])}:${textOf(record['nodeId'])}`;
    }
    case 'puzzle-solved': {
      return `puzzle-solved:${textOf(record['puzzleId'])}`;
    }
    case 'quiz-passed': {
      return `quiz-passed:${textOf(record['quizId'])}`;
    }
    default: {
      return undefined;
    }
  }
}

function isLiteralEntailment(
  source: Readonly<Record<string, unknown>>,
  goal: Readonly<Record<string, unknown>>,
): boolean {
  if (kindOf(source) !== kindOf(goal)) return false;
  if (kindOf(source) === 'counter-at-least') {
    return (
      textOf(source['key']) === textOf(goal['key']) &&
      numberOf(source['value']) >= numberOf(goal['value'])
    );
  }
  const sourceKey = literalKey(source);
  return sourceKey !== undefined && sourceKey === literalKey(goal);
}

// Single-valued literals: two different positions/states/nodes cannot both
// hold. Multi-valued literals (flags, inventory, visited rooms, topics,
// solved puzzles, passed quizzes, counters) deliberately return false.
function areLiteralsExclusive(
  left: Readonly<Record<string, unknown>>,
  right: Readonly<Record<string, unknown>>,
): boolean {
  const kind = kindOf(left);
  if (kind !== kindOf(right)) return false;
  switch (kind) {
    case 'in-room': {
      return textOf(left['roomId']) !== textOf(right['roomId']);
    }
    case 'in-area': {
      return (
        textOf(left['worldId']) !== textOf(right['worldId']) ||
        textOf(left['areaId']) !== textOf(right['areaId'])
      );
    }
    case 'actor-state': {
      return (
        textOf(left['actorId']) === textOf(right['actorId']) &&
        textOf(left['stateId']) !== textOf(right['stateId'])
      );
    }
    case 'in-node': {
      return (
        textOf(left['actorId']) === textOf(right['actorId']) &&
        textOf(left['nodeId']) !== textOf(right['nodeId'])
      );
    }
    default: {
      return false;
    }
  }
}

// True only when every state satisfying `source` also satisfies `goal`.
export function doesEntail(source: unknown, goal: unknown): boolean {
  const from = unwrapDoubleNot(source);
  const to = unwrapDoubleNot(goal);
  if (isAlwaysFalse(from) || isAlwaysTrue(to)) return true;
  const goalKind = kindOf(to);
  if (goalKind === 'not') {
    const inner = asRecord(to['of']);
    return inner !== undefined && isExclusive(from, inner);
  }
  const sourceKind = kindOf(from);
  if (sourceKind === 'not') return false;
  if (goalKind === 'all') {
    return childrenOf(to).every((child) => doesEntail(from, child));
  }
  if (goalKind === 'any') {
    return childrenOf(to).some((child) => doesEntail(from, child));
  }
  if (sourceKind === 'all') {
    return childrenOf(from).some((child) => doesEntail(child, to));
  }
  if (sourceKind === 'any') {
    return childrenOf(from).every((child) => doesEntail(child, to));
  }
  return isLiteralEntailment(from, to);
}

// True only when no state can satisfy both conditions at once.
export function isExclusive(left: unknown, right: unknown): boolean {
  const first = unwrapDoubleNot(left);
  const second = unwrapDoubleNot(right);
  if (isAlwaysFalse(first) || isAlwaysFalse(second)) return true;
  const firstKind = kindOf(first);
  const secondKind = kindOf(second);
  if (firstKind === 'not' || secondKind === 'not') {
    if (firstKind === 'not' && secondKind === 'not') return false;
    const positive = firstKind === 'not' ? second : first;
    const negative = firstKind === 'not' ? first : second;
    const inner = asRecord(negative['of']);
    return inner !== undefined && doesEntail(positive, inner);
  }
  if (firstKind === 'all') {
    return childrenOf(first).some((child) => isExclusive(child, second));
  }
  if (secondKind === 'all') {
    return childrenOf(second).some((child) => isExclusive(first, child));
  }
  if (firstKind === 'any') {
    return childrenOf(first).every((child) => isExclusive(child, second));
  }
  if (secondKind === 'any') {
    return childrenOf(second).every((child) => isExclusive(first, child));
  }
  return areLiteralsExclusive(first, second);
}
