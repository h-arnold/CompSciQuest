// Edge extraction for rule cards: topics, puzzles, hazards and hints. Every
// link comes from a canonical condition, effect, match, trigger or schedule;
// authored clues, telegraphs and counter keys never become edges.

import {
  addLink,
  linksForCondition,
  linksForEffect,
  visitCondition,
} from './edges.ts';
import {
  ASK_MATCH_KINDS,
  GIVE_MATCH_KINDS,
  asText,
  isRecord,
  list,
  type Context,
  type Data,
} from './types.ts';

function emitTopicMatchEdges(context: Context, id: string, match: Data): void {
  const matchKind = asText(match['kind']);
  const matchItemIds = list(match['itemIds']);
  if (GIVE_MATCH_KINDS.has(matchKind)) {
    for (const itemId of matchItemIds) {
      if (typeof itemId === 'string') {
        addLink(context, id, itemId, 'references-item', {
          matchKind,
          itemIds: matchItemIds,
        });
      }
    }
    return;
  }
  if (!ASK_MATCH_KINDS.has(matchKind)) return;
  const matchObjectIds = list(match['objectIds']);
  for (const objectId of matchObjectIds) {
    if (typeof objectId === 'string') {
      addLink(context, id, objectId, 'references-spec-topic', {
        matchKind,
        objectIds: matchObjectIds,
      });
    }
  }
}

// Topic effects, match objects and active conditions.
export function emitTopicEdges(context: Context): void {
  const topics = context.build.catalogues.conversationTopics;
  for (const entry of topics) {
    const id = asText(entry['id']);
    const effects = list(entry['effects']);
    for (const effect of effects) {
      if (isRecord(effect)) linksForEffect(context, id, effect);
    }
    const rawMatch = entry['match'];
    if (isRecord(rawMatch)) emitTopicMatchEdges(context, id, rawMatch);
    visitCondition(entry['isActive'], (condition) =>
      linksForCondition(context, id, condition),
    );
  }
}

// Puzzle requirements, solve effects and explicit dependency metadata.
export function emitPuzzleEdges(context: Context): void {
  const puzzles = context.build.catalogues.puzzles;
  for (const entry of puzzles) {
    const id = asText(entry['id']);
    visitCondition(entry['requirements'], (condition) =>
      linksForCondition(context, id, condition),
    );
    const effects = list(entry['onSolve']);
    for (const effect of effects) {
      if (isRecord(effect)) linksForEffect(context, id, effect);
    }
    const dependsOn = list(entry['dependsOn']);
    for (const dependency of dependsOn) {
      if (typeof dependency === 'string') {
        addLink(context, id, dependency, 'depends-on', { dependsOn });
      }
    }
    const topicId = asText(entry['topicId']);
    if (topicId.length > 0) {
      addLink(context, id, topicId, 'references-topic', { topicId });
    }
    const hintSequenceId = asText(entry['hintSequenceId']);
    if (hintSequenceId.length > 0) {
      addLink(context, id, hintSequenceId, 'references-hint', {
        hintSequenceId,
      });
    }
  }
}

function emitHazardTrigger(context: Context, id: string, entry: Data): void {
  const rawTrigger = entry['trigger'];
  const trigger = isRecord(rawTrigger) ? rawTrigger : undefined;
  if (trigger === undefined) return;
  const triggerKind = asText(trigger['kind']);
  if (triggerKind === 'on-room-enter') {
    const roomId = asText(trigger['roomId']);
    addLink(context, id, roomId, 'requires-room', { triggerKind, roomId });
    return;
  }
  if (triggerKind === 'on-item-used') {
    const itemId = asText(trigger['itemId']);
    addLink(context, id, itemId, 'requires-item', { triggerKind, itemId });
    return;
  }
  addLink(context, id, id, 'trigger', { triggerKind, trigger });
}

function emitHazardSchedule(context: Context, id: string, entry: Data): void {
  const rawSchedule = entry['schedule'];
  const schedule = isRecord(rawSchedule) ? rawSchedule : undefined;
  if (schedule === undefined) return;
  addLink(context, id, id, 'scheduled', {
    id: asText(schedule['id']),
    kind: asText(schedule['kind']),
    remainingTurns: schedule['remainingTurns'],
    effect: schedule['effect'],
  });
}

// Hazard trigger, when, effects and schedule (no scheduled-event node kind).
export function emitHazardEdges(context: Context): void {
  const hazards = context.build.catalogues.hazards;
  for (const entry of hazards) {
    const id = asText(entry['id']);
    emitHazardTrigger(context, id, entry);
    visitCondition(entry['when'], (condition) =>
      linksForCondition(context, id, condition),
    );
    const effects = list(entry['effects']);
    for (const effect of effects) {
      if (isRecord(effect)) linksForEffect(context, id, effect);
    }
    emitHazardSchedule(context, id, entry);
  }
}

// Hint targets are resolved by the node kind that owns each id; unsolved ids
// emit no edge. Only flag-set unlock conditions become flag edges.
export function emitHintEdges(context: Context): void {
  const hints = context.build.catalogues.hints;
  for (const entry of hints) {
    const id = asText(entry['id']);
    const targets = list(entry['targets']);
    for (const target of targets) {
      if (typeof target !== 'string') continue;
      const targetNode = context.nodesById.get(target);
      if (targetNode === undefined) continue;
      addLink(context, id, target, 'targets', {
        target,
        targetKind: String(targetNode.metadata['node_type']),
      });
    }
    const levels = list(entry['levels']);
    for (const level of levels) {
      if (!isRecord(level)) continue;
      visitCondition(level['unlock'], (condition) => {
        if (asText(condition['kind']) !== 'flag-set') return;
        const flag = asText(condition['flag']);
        addLink(context, id, flag, 'requires-flag', {
          conditionKind: 'flag-set',
          flag,
          level: level['level'],
        });
      });
    }
  }
}
