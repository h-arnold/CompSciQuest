// Red tests for the DM-A topic-menu enumeration (matrix rows DM-ENUM-1..4).
// The module src/core/npcs/TopicMenu.ts implements this enumeration. It is a
// function of the bundle and the runtime state: node topics first in the
// node's declared order, then standing topics in authored order, deduplicated
// by topic id with the node position winning.
import { describe, expect, it } from 'vitest';
import type { ConversationTopic } from '../../src/core/npcs/ConversationTopic';
import { activeTopicsFor } from '../../src/core/npcs/TopicMenu';
import {
  ACTOR_ID,
  NODE_ID,
  node,
  npcBundle,
  npcDto,
  npcState,
  topic,
} from '../fixtures/npcs';

// Helpers.

function idsOf(topics: readonly ConversationTopic[]): readonly string[] {
  return topics.map((entry) => entry.id);
}

function bundleWith(...topics: readonly ConversationTopic[]) {
  return npcBundle({ topics });
}

describe('DM-ENUM-1: the enumeration lists only isActive-passing topics', () => {
  it('node topics come before standing topics while a node is open', () => {
    const nodeFirst = topic({ id: 'topic-node-first' });
    const nodeSecond = topic({ id: 'topic-node-second' });
    const standingA = topic({ id: 'topic-standing-a' });
    const standingB = topic({ id: 'topic-standing-b' });
    const bundle = npcBundle({
      topics: [nodeFirst, nodeSecond, standingA, standingB],
      nodes: [node({ id: NODE_ID, topics: [nodeFirst, nodeSecond] })],
    });
    const state = npcState({
      npcs: { [ACTOR_ID]: npcDto({ activeNodeId: NODE_ID }) },
    });
    expect(idsOf(activeTopicsFor(bundle, state, ACTOR_ID))).toEqual([
      'topic-node-first',
      'topic-node-second',
      'topic-standing-a',
      'topic-standing-b',
    ]);
  });

  it('a topic whose isActive gate fails is omitted', () => {
    const gated = topic({
      id: 'topic-gated',
      isActive: { kind: 'in-room', roomId: 'room-elsewhere' },
    });
    const open = topic({ id: 'topic-open' });
    const bundle = npcBundle({ topics: [gated, open] });
    const state = npcState({});
    expect(idsOf(activeTopicsFor(bundle, state, ACTOR_ID))).toEqual([
      'topic-open',
    ]);
  });

  it('an unknown actor is offered no topics', () => {
    const standing = topic({ id: 'topic-standing-known' });
    const bundle = npcBundle({ topics: [standing] });
    const state = npcState({});
    expect(idsOf(activeTopicsFor(bundle, state, ACTOR_ID))).toEqual([
      'topic-standing-known',
    ]);
    expect(idsOf(activeTopicsFor(bundle, state, 'actor-unknown'))).toEqual([]);
  });
});

describe('DM-ENUM-2: exhausted once topics are omitted in either layer', () => {
  it('an exhausted once topic is omitted while a fresh once topic stays listed', () => {
    const usedStanding = topic({
      id: 'topic-used-standing',
      strategy: { kind: 'once' },
    });
    const usedNode = topic({
      id: 'topic-used-node',
      strategy: { kind: 'once' },
    });
    const fresh = topic({ id: 'topic-fresh', strategy: { kind: 'once' } });
    const bundle = npcBundle({ topics: [usedStanding, usedNode, fresh] });
    const state = npcState({
      npcs: {
        [ACTOR_ID]: npcDto({
          topicUses: { 'topic-used-standing': 1, 'topic-used-node': 1 },
        }),
      },
    });
    expect(idsOf(activeTopicsFor(bundle, state, ACTOR_ID))).toEqual([
      'topic-fresh',
    ]);
  });

  it('sequence and rotating topics stay listed however often they have been used', () => {
    const usedSequence = topic({
      id: 'topic-seq',
      strategy: { kind: 'sequence' },
    });
    const usedRotating = topic({
      id: 'topic-rot',
      strategy: { kind: 'rotating' },
    });
    const bundle = npcBundle({ topics: [usedSequence, usedRotating] });
    const state = npcState({
      npcs: {
        [ACTOR_ID]: npcDto({
          topicUses: { 'topic-seq': 3, 'topic-rot': 5 },
        }),
      },
    });
    expect(idsOf(activeTopicsFor(bundle, state, ACTOR_ID))).toEqual([
      'topic-seq',
      'topic-rot',
    ]);
  });

  it('an exhausted once topic carried by the open node is omitted', () => {
    const spentNodeTopic = topic({
      id: 'topic-node-spent',
      strategy: { kind: 'once' },
    });
    const bundle = npcBundle({
      topics: [spentNodeTopic],
      nodes: [node({ id: NODE_ID, topics: [spentNodeTopic] })],
    });
    const spent = npcState({
      npcs: {
        [ACTOR_ID]: npcDto({
          activeNodeId: NODE_ID,
          topicUses: { 'topic-node-spent': 1 },
        }),
      },
    });
    expect(idsOf(activeTopicsFor(bundle, spent, ACTOR_ID))).toEqual([]);
    const fresh = npcState({
      npcs: { [ACTOR_ID]: npcDto({ activeNodeId: NODE_ID }) },
    });
    expect(idsOf(activeTopicsFor(bundle, fresh, ACTOR_ID))).toEqual([
      'topic-node-spent',
    ]);
  });
});

describe('DM-ENUM-3: node-gated topics follow the node progression', () => {
  it('a standing topic gated on the open node is listed only while the node is open', () => {
    const gated = topic({
      id: 'topic-lesson-only',
      isActive: { kind: 'in-node', actorId: ACTOR_ID, nodeId: NODE_ID },
    });
    const open = npcState({
      npcs: { [ACTOR_ID]: npcDto({ activeNodeId: NODE_ID }) },
    });
    const listed = idsOf(activeTopicsFor(bundleWith(gated), open, ACTOR_ID));
    expect(listed).toContain('topic-lesson-only');
    const closed = npcState({ npcs: { [ACTOR_ID]: npcDto() } });
    const listedWhenClosed = idsOf(
      activeTopicsFor(bundleWith(gated), closed, ACTOR_ID),
    );
    expect(listedWhenClosed).not.toContain('topic-lesson-only');
  });

  it('a topic shared by the open node and the standing catalogue is listed exactly once, at the node position', () => {
    const shared = topic({ id: 'topic-shared' });
    const standingOnly = topic({ id: 'topic-standing-only' });
    const bundle = npcBundle({
      topics: [shared, standingOnly],
      nodes: [node({ id: NODE_ID, topics: [shared] })],
    });
    const state = npcState({
      npcs: { [ACTOR_ID]: npcDto({ activeNodeId: NODE_ID }) },
    });
    const ids = idsOf(activeTopicsFor(bundle, state, ACTOR_ID));
    expect(ids.filter((id) => id === 'topic-shared')).toHaveLength(1);
    expect(ids.indexOf('topic-shared')).toBeLessThan(
      ids.indexOf('topic-standing-only'),
    );
  });
});

describe('DM-ENUM-4: an expired or exited node contributes nothing', () => {
  it('with no active node the enumeration falls back to the standing topics', () => {
    const nodeTopic = topic({ id: 'topic-node-only' });
    const standing = topic({ id: 'topic-standing' });
    const bundle = npcBundle({
      topics: [nodeTopic, standing],
      nodes: [node({ id: NODE_ID, topics: [nodeTopic] })],
    });
    const exited = npcState({ npcs: { [ACTOR_ID]: npcDto() } });
    expect(idsOf(activeTopicsFor(bundle, exited, ACTOR_ID))).toEqual([
      'topic-standing',
    ]);
  });
});
