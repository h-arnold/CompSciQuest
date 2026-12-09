// Shared link construction and canonical condition/effect translation. Every
// edge is EXTRACTED from a canonical field, deduplicated by source/target/
// relation, with detail carried in metadata rather than in a second edge.

import {
  FIELD_PRIORITY,
  asText,
  isRecord,
  list,
  nodeId,
  type Context,
  type Data,
} from './types.ts';

export function addLink(
  context: Context,
  sourceId: string,
  targetId: string,
  relation: string,
  metadata: Data,
): void {
  const source = context.nodesById.get(sourceId);
  if (source === undefined || !context.nodesById.has(targetId)) return;
  const key = `${sourceId}|${targetId}|${relation}`;
  const existing = context.links.get(key);
  if (existing !== undefined) {
    context.links.set(key, {
      ...existing,
      metadata: { ...existing.metadata, ...metadata },
    });
    return;
  }
  context.links.set(key, {
    source: nodeId(sourceId),
    target: nodeId(targetId),
    relation,
    confidence: 'EXTRACTED',
    source_file: source.source_file,
    source_location: source.source_location,
    _origin: 'derived',
    metadata,
  });
}

export function visitCondition(
  value: unknown,
  visit: (condition: Data) => void,
): void {
  if (Array.isArray(value)) {
    for (const child of value) visitCondition(child, visit);
    return;
  }
  if (!isRecord(value)) return;
  visit(value);
  const kind = asText(value['kind']);
  const nested = value['of'];
  if ((kind === 'all' || kind === 'any') && Array.isArray(nested)) {
    for (const child of nested) visitCondition(child, visit);
  } else if (kind === 'not' && isRecord(nested)) {
    visitCondition(nested, visit);
  }
}

export function registerFlag(
  context: Context,
  flag: string,
  field: string,
  entryId: string,
): void {
  if (flag.length === 0) return;
  const known = context.flags.get(flag);
  if (known === undefined) {
    context.flags.set(flag, { field, entryId });
    return;
  }
  const rank = FIELD_PRIORITY[field] ?? Number.MAX_SAFE_INTEGER;
  const held = FIELD_PRIORITY[known.field] ?? Number.MAX_SAFE_INTEGER;
  if (rank >= held) return;
  known.field = field;
  known.entryId = entryId;
}

export function registerConditionFlags(
  context: Context,
  value: unknown,
  field: string,
  entryId: string,
): void {
  visitCondition(value, (condition) => {
    if (asText(condition['kind']) === 'flag-set') {
      registerFlag(context, asText(condition['flag']), field, entryId);
    }
  });
}

export function registerEffectFlags(
  context: Context,
  effects: unknown,
  field: string,
  entryId: string,
): void {
  const rows = list(effects);
  for (const effect of rows) {
    if (isRecord(effect) && asText(effect['kind']) === 'set-flag') {
      registerFlag(context, asText(effect['flag']), field, entryId);
    }
  }
}

function addItemEffectLink(
  context: Context,
  sourceId: string,
  effect: Data,
  kind: string,
  relation: string,
): void {
  const itemId = asText(effect['itemId']);
  addLink(context, sourceId, itemId, relation, {
    effectKind: kind,
    itemId,
  });
}

function addRoomConditionLink(
  context: Context,
  sourceId: string,
  condition: Data,
  kind: string,
): void {
  const roomId = asText(condition['roomId']);
  addLink(context, sourceId, roomId, 'requires-room', {
    conditionKind: kind,
    roomId,
  });
}

export function linksForEffect(
  context: Context,
  sourceId: string,
  effect: Data,
): void {
  const kind = asText(effect['kind']);
  switch (kind) {
    case 'set-flag': {
      const flag = asText(effect['flag']);
      addLink(context, sourceId, flag, 'sets-flag', {
        effectKind: kind,
        flag,
        value: effect['value'],
      });
      break;
    }
    case 'set-actor-state': {
      const stateId = asText(effect['stateId']);
      addLink(context, sourceId, stateId, 'sets-actor-state', {
        effectKind: kind,
        actorId: asText(effect['actorId']),
        stateId,
      });
      break;
    }
    case 'grant-item': {
      addItemEffectLink(context, sourceId, effect, kind, 'grants-item');
      break;
    }
    case 'remove-item': {
      addItemEffectLink(context, sourceId, effect, kind, 'removes-item');
      break;
    }
    case 'transfer-item': {
      addItemEffectLink(context, sourceId, effect, kind, 'transfers-item');
      break;
    }
    case 'move-player': {
      const roomId = asText(effect['roomId']);
      addLink(context, sourceId, roomId, 'sets-room', {
        effectKind: kind,
        roomId,
        reason: effect['reason'],
      });
      break;
    }
    case 'complete-topic': {
      const topicId = asText(effect['topicId']);
      addLink(context, sourceId, topicId, 'references-topic', {
        effectKind: kind,
        topicId,
      });
      break;
    }
    case 'start-quiz': {
      const quizId = asText(effect['quizId']);
      addLink(context, sourceId, quizId, 'starts-quiz', {
        effectKind: kind,
        quizId,
        actorId: asText(effect['actorId']),
      });
      break;
    }
    case 'show-hint': {
      const hintId = asText(effect['hintId']);
      addLink(context, sourceId, hintId, 'references-hint', {
        effectKind: kind,
        hintId,
        level: effect['level'],
      });
      break;
    }
    case 'enter-node': {
      const targetNodeId = asText(effect['nodeId']);
      addLink(context, sourceId, targetNodeId, 'enters-node', {
        effectKind: kind,
        actorId: asText(effect['actorId']),
        nodeId: targetNodeId,
      });
      break;
    }
    case 'exit-node': {
      const actorId = asText(effect['actorId']);
      addLink(context, sourceId, actorId, 'exits-node', {
        effectKind: kind,
        actorId,
      });
      break;
    }
    case 'change-lives': {
      // Life loss has no dedicated node kind; the canonical effect detail lives
      // on a self-edge so the endpoint still resolves.
      addLink(context, sourceId, sourceId, 'life-loss', {
        effectKind: kind,
        delta: effect['delta'],
        reason: effect['reason'],
      });
      break;
    }
    default: {
      break;
    }
  }
}

export function linksForCondition(
  context: Context,
  sourceId: string,
  condition: Data,
): void {
  const kind = asText(condition['kind']);
  switch (kind) {
    case 'flag-set': {
      const flag = asText(condition['flag']);
      addLink(context, sourceId, flag, 'requires-flag', {
        conditionKind: kind,
        flag,
      });
      break;
    }
    case 'actor-state': {
      const stateId = asText(condition['stateId']);
      addLink(context, sourceId, stateId, 'requires-actor-state', {
        conditionKind: kind,
        actorId: asText(condition['actorId']),
        stateId,
      });
      break;
    }
    case 'has-item':
    case 'item-open':
    case 'item-unlocked': {
      // Every one of these names one declared item; the lock kinds join the
      // same hub (shared-rules.md §3).
      const itemId = asText(condition['itemId']);
      addLink(context, sourceId, itemId, 'references-item', {
        conditionKind: kind,
        itemId,
      });
      break;
    }
    case 'visited-room': {
      addRoomConditionLink(context, sourceId, condition, kind);
      break;
    }
    case 'in-room': {
      addRoomConditionLink(context, sourceId, condition, kind);
      break;
    }
    case 'quiz-passed': {
      const quizId = asText(condition['quizId']);
      addLink(context, sourceId, quizId, 'references-quiz', {
        conditionKind: kind,
        quizId,
      });
      break;
    }
    case 'topic-complete': {
      const topicId = asText(condition['topicId']);
      addLink(context, sourceId, topicId, 'references-topic', {
        conditionKind: kind,
        topicId,
      });
      break;
    }
    case 'in-area': {
      const worldId = asText(condition['worldId']);
      const areaId = asText(condition['areaId']);
      addLink(context, sourceId, worldId, 'in-area', {
        conditionKind: kind,
        worldId,
        areaId,
      });
      addLink(context, sourceId, areaId, 'in-area', {
        conditionKind: kind,
        worldId,
        areaId,
      });
      break;
    }
    case 'npc-knows': {
      const actorId = asText(condition['actorId']);
      const topicId = asText(condition['topicId']);
      // knownTopics is an open namespace (npcs.md §4): the topicId rides on
      // the actor edge as metadata and only becomes its own edge when a
      // spec-topic or conversation-topic node carries that ID.
      addLink(context, sourceId, actorId, 'knows-topic', {
        conditionKind: kind,
        actorId,
        topicId,
      });
      const topicNode = context.nodesById.get(topicId);
      const topicNodeType = topicNode?.metadata['node_type'];
      if (
        topicNodeType === 'spec-topic' ||
        topicNodeType === 'conversation-topic'
      ) {
        addLink(context, sourceId, topicId, 'references-topic', {
          conditionKind: kind,
          actorId,
          topicId,
        });
      }
      break;
    }
    case 'in-node': {
      const actorId = asText(condition['actorId']);
      const conversationNodeId = asText(condition['nodeId']);
      addLink(context, sourceId, actorId, 'in-node', {
        conditionKind: kind,
        actorId,
        nodeId: conversationNodeId,
      });
      addLink(context, sourceId, conversationNodeId, 'in-node', {
        conditionKind: kind,
        actorId,
        nodeId: conversationNodeId,
      });
      break;
    }
    case 'counter-at-least': {
      // No counter node kind exists; the threshold detail lives on a
      // self-edge following the change-lives precedent in linksForEffect.
      addLink(context, sourceId, sourceId, 'counter-threshold', {
        conditionKind: kind,
        key: asText(condition['key']),
        value: condition['value'],
      });
      break;
    }
    case 'puzzle-solved': {
      const puzzleId = asText(condition['puzzleId']);
      addLink(context, sourceId, puzzleId, 'depends-on', {
        conditionKind: kind,
        puzzleId,
      });
      break;
    }
    default: {
      break;
    }
  }
}
