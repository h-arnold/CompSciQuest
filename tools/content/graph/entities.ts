// Edge extraction for canonical entities: containment, exits, ownership, actor
// bindings, embedded node topics, spec-topic coverage and quiz question order.
// Declaration order is preserved and no prose reaches metadata.

import { addLink, linksForEffect } from './edges.ts';
import { asText, isRecord, list, type Context, type Data } from './types.ts';

// Containment follows generated declaration order: world areaIds, then the
// derived area roomIds.
export function emitContainmentEdges(context: Context): void {
  const worlds = context.build.catalogues.worlds;
  for (const entry of worlds) {
    const id = asText(entry['id']);
    const areaIds = list(entry['areaIds']);
    for (const areaId of areaIds) {
      if (typeof areaId === 'string') {
        addLink(context, id, areaId, 'contains', {
          areaId,
          areaIds,
        });
      }
    }
  }
  const areas = context.build.catalogues.areas;
  for (const entry of areas) {
    const id = asText(entry['id']);
    const roomIds = list(entry['roomIds']);
    for (const roomId of roomIds) {
      if (typeof roomId === 'string') {
        addLink(context, id, roomId, 'contains', {
          roomId,
          roomIds,
        });
      }
    }
  }
}

// Exits carry the canonical direction, target, preconditions and denial text.
export function emitRoomEdges(context: Context): void {
  const rooms = context.build.catalogues.rooms;
  for (const entry of rooms) {
    const id = asText(entry['id']);
    const exits = list(entry['exits']);
    for (const exit of exits) {
      if (!isRecord(exit)) continue;
      const targetRoomId = asText(exit['targetRoomId']);
      const blocked = exit['blockedText'];
      addLink(context, id, targetRoomId, 'exits-to', {
        direction: asText(exit['direction']),
        targetRoomId,
        preconditions: list(exit['preconditions']),
        ...(typeof blocked === 'string' && { blockedText: blocked }),
      });
    }
  }
}

// Ownership follows initialRoom, which may name a room or a non-portable item.
function emitOwnership(context: Context, entry: Data, id: string): void {
  const owner = asText(entry['initialRoom']);
  if (owner.length === 0) return;
  addLink(context, owner, id, 'holds', { initialRoom: owner });
}

export function emitItemEdges(context: Context): void {
  const items = context.build.catalogues.items;
  for (const entry of items) {
    const id = asText(entry['id']);
    emitOwnership(context, entry, id);
    const uses = list(entry['targetedUses']);
    for (const use of uses) {
      if (!isRecord(use)) continue;
      const targetId = asText(use['targetId']);
      addLink(context, id, targetId, 'acts-on', {
        targetId,
        roomId: asText(use['roomId']),
        requires: list(use['requires']),
        effects: list(use['effects']),
      });
      const effects = list(use['effects']);
      for (const effect of effects) {
        if (isRecord(effect)) linksForEffect(context, id, effect);
      }
    }
  }
}

// Actor bindings and embedded node topics.
export function emitActorAndNodeEdges(context: Context): void {
  const topics = context.build.catalogues.conversationTopics;
  for (const entry of topics) {
    const actorId = asText(entry['actorId']);
    if (actorId.length > 0) {
      addLink(context, actorId, asText(entry['id']), 'speaks', { actorId });
    }
  }
  const nodes = context.build.catalogues.nodes;
  for (const entry of nodes) {
    const id = asText(entry['id']);
    const defaultTopicId = asText(entry['defaultTopicId']);
    const embedded = list(entry['topics']);
    for (const topic of embedded) {
      if (!isRecord(topic)) continue;
      const topicId = asText(topic['id']);
      addLink(context, id, topicId, 'contains', {
        topicId,
        ...(topicId === defaultTopicId && { defaultTopicId }),
      });
    }
  }
}

// Spec-topic coverage and quiz question order. Coverage prose and score are
// deliberately absent from both node and link metadata.
export function emitSpecAndQuizEdges(context: Context): void {
  const specTopics = context.build.catalogues.specTopics;
  for (const entry of specTopics) {
    const id = asText(entry['id']);
    const roomIds = list(entry['roomIds']);
    for (const roomId of roomIds) {
      if (typeof roomId === 'string') {
        addLink(context, id, roomId, 'covers-room', { roomId });
      }
    }
  }
  emitQuizEdges(context);
}

// Questions stay in authored order; onPass and onFail effects become flag,
// topic and consequence edges so quiz-produced flags resolve in the graph.
function emitQuizEdges(context: Context): void {
  const quizzes = context.build.catalogues.quizzes;
  for (const entry of quizzes) {
    const id = asText(entry['id']);
    const questionIds = list(entry['questionIds']);
    for (const questionId of questionIds) {
      if (typeof questionId === 'string') {
        addLink(context, id, questionId, 'contains-question', { questionId });
      }
    }
    const effects = [...list(entry['onPass']), ...list(entry['onFail'])];
    for (const effect of effects) {
      if (isRecord(effect)) linksForEffect(context, id, effect);
    }
  }
}
