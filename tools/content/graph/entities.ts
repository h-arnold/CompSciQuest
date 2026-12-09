// Edge extraction for canonical entities: containment, exits, ownership, actor
// bindings, embedded node topics, spec-topic coverage and quiz question order.
// Declaration order is preserved and no prose reaches metadata.

import { textVariantsOf } from '../../../src/content/VariantTextValidation.ts';
import {
  addLink,
  linksForCondition,
  linksForEffect,
  visitCondition,
} from './edges.ts';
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
      // Exit preconditions enter the same condition hub as every other
      // canonical condition, so a kind the hub knows links from the room.
      visitCondition(exit['preconditions'], (condition) =>
        linksForCondition(context, id, condition),
      );
    }
  }
}

// Ownership follows initialRoom, which may name a room or a non-portable item.
function emitOwnership(context: Context, entry: Data, id: string): void {
  const owner = asText(entry['initialRoom']);
  if (owner.length === 0) return;
  addLink(context, owner, id, 'holds', { initialRoom: owner });
}

function emitUseEdges(
  context: Context,
  id: string,
  uses: readonly unknown[],
): void {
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

// A put row is declared on its target. Only a specific row has an acting item;
// a wildcard row emits no `acts-on` (so never a target self-loop) and anchors
// its effect edges on the target (targeted-puts.md §4 Slice 3).
function emitPutEdges(
  context: Context,
  id: string,
  puts: readonly unknown[],
): void {
  for (const put of puts) {
    if (!isRecord(put)) continue;
    const putItemId = asText(put['itemId']);
    if (putItemId.length > 0) {
      addLink(context, putItemId, id, 'acts-on', {
        targetId: id,
        roomId: asText(put['roomId']),
        requires: list(put['requires']),
        effects: list(put['effects']),
      });
    }
    const anchor = putItemId.length > 0 ? putItemId : id;
    const effects = list(put['effects']);
    for (const effect of effects) {
      if (isRecord(effect)) linksForEffect(context, anchor, effect);
    }
  }
}

// `unlockedBy` is declared on its target and names the accepted keys. Each key
// emits `acts-on` from the key to the target; the list carries no effects, so
// there is nothing to anchor on the key (content-toolchain.md §8).
function emitUnlockedByEdges(
  context: Context,
  id: string,
  keys: readonly unknown[],
): void {
  for (const key of keys) {
    const keyItemId = asText(key);
    if (keyItemId.length > 0) {
      addLink(context, keyItemId, id, 'acts-on', { targetId: id });
    }
  }
}

export function emitItemEdges(context: Context): void {
  const items = context.build.catalogues.items;
  for (const entry of items) {
    const id = asText(entry['id']);
    emitOwnership(context, entry, id);
    emitUseEdges(context, id, list(entry['targetedUses']));
    emitPutEdges(context, id, list(entry['targetedPuts']));
    emitUnlockedByEdges(context, id, list(entry['unlockedBy']));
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

// Variant conditions on room, item, scenery and topic text become the same
// edges their non-variant counterparts emit, through the shared enumerator and
// hub. VARIANT_TEXT_FIELDS in VariantTextValidation.ts owns the field list.
export function emitVariantEdges(context: Context): void {
  const rooms = context.build.catalogues.rooms;
  const items = context.build.catalogues.items;
  const topics = context.build.catalogues.conversationTopics;
  for (const entry of textVariantsOf(rooms, items, topics)) {
    if (entry.kind !== 'variant') continue;
    visitCondition(entry.when, (condition) =>
      linksForCondition(context, entry.ownerId, condition),
    );
  }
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
