// CT-GRAPH-01…07: interaction-graph registration for variant conditions
// (conditional-text.md §Validation interaction-graph paragraph;
// content-toolchain.md §8; npcs.md §4 for the npc-knows open namespace).
// Built through the public graph surface (buildCatalogues ->
// emitInteractionGraph via the interactionGraph fixture harness) from the
// S2a variant card fixture; assertions follow the InteractionGraph.test.ts
// node/link patterns. Relation vocabulary is asserted only where the
// matrix or existing hub behaviour names it (references-item,
// references-topic, requires-flag, counter-threshold); for the four new
// kinds the pinned contract is the endpoints and carried metadata.
import { describe, expect, it } from 'vitest';
import {
  graphFrom,
  type GraphLink,
  type GraphNode,
  type InteractionGraph,
} from '../fixtures/interactionGraph';
import {
  ACTOR_ID,
  AREA_ID,
  CONVERSATION_TOPIC_ID,
  ITEM_ID,
  OTHER_ITEM_ID,
  ROOM_ID,
  SPEC_TOPIC_ID,
  WORLD_ID,
  block,
  flagSet,
  variant,
  variantRoomCards,
  type VariantCardOptions,
} from '../fixtures/variantText';

type Graph = InteractionGraph;

function nodeOf(graph: Graph, label: string): GraphNode {
  const found = graph.nodes.find((node) => node.label === label);
  expect(found, `graph must emit a node labelled '${label}'`).toBeDefined();
  if (found === undefined) throw new Error('unreachable after assertion');
  return found;
}

function nodeMap(graph: Graph): Map<string, GraphNode> {
  return new Map(graph.nodes.map((node) => [node.id, node]));
}

function linksFrom(graph: Graph, label: string): readonly GraphLink[] {
  const source = nodeOf(graph, label);
  return graph.links.filter((link) => link.source === source.id);
}

function linksBetween(
  graph: Graph,
  sourceLabel: string,
  targetLabel: string,
): readonly GraphLink[] {
  const source = nodeOf(graph, sourceLabel);
  const target = nodeOf(graph, targetLabel);
  return graph.links.filter(
    (link) => link.source === source.id && link.target === target.id,
  );
}

function targetLabels(graph: Graph, links: readonly GraphLink[]): string[] {
  const byId = nodeMap(graph);
  return links.map((link) => byId.get(link.target)?.label ?? link.target);
}

function hasText(value: unknown, text: string): boolean {
  return String(JSON.stringify(value)).includes(text);
}

function expectLink(
  graph: Graph,
  sourceLabel: string,
  targetLabel: string,
): GraphLink {
  const links = linksBetween(graph, sourceLabel, targetLabel);
  expect(
    links.length,
    `${sourceLabel} must link to ${targetLabel}`,
  ).toBeGreaterThan(0);
  const [first] = links;
  if (first === undefined) throw new Error('unreachable after assertion');
  return first;
}

async function graphFor(options: VariantCardOptions): Promise<Graph> {
  return graphFrom(variantRoomCards(options));
}

function flagEntry(flag: string) {
  return variant(flagSet(flag));
}

function proseBlock(flag: string) {
  const entry = flagEntry(flag);
  return block([entry]);
}

describe('variant condition graph registration (CT-GRAPH-01…07)', () => {
  it('CT-GRAPH-01: an in-area variant condition links the source to the world and area nodes', async () => {
    const when = { kind: 'in-area', worldId: WORLD_ID, areaId: AREA_ID };
    const entry = variant(when);
    const description = block([entry]);
    const graph = await graphFor({ description });

    const worldLink = expectLink(graph, ROOM_ID, WORLD_ID);
    expect(hasText(worldLink.metadata, 'in-area')).toBe(true);
    expect(hasText(worldLink.metadata, WORLD_ID)).toBe(true);
    const areaLink = expectLink(graph, ROOM_ID, AREA_ID);
    expect(hasText(areaLink.metadata, 'in-area')).toBe(true);
    expect(hasText(areaLink.metadata, AREA_ID)).toBe(true);
  });

  it('CT-GRAPH-02: an npc-knows variant with a topic node links the source to the actor and the topic node', async () => {
    const conversationWhen = {
      kind: 'npc-knows',
      actorId: ACTOR_ID,
      topicId: CONVERSATION_TOPIC_ID,
    };
    const conversationEntry = variant(conversationWhen);
    const itemDescription = block([conversationEntry]);
    const graph = await graphFor({
      itemOverrides: { description: itemDescription },
    });

    const actorLink = expectLink(graph, ITEM_ID, ACTOR_ID);
    expect(hasText(actorLink.metadata, 'npc-knows')).toBe(true);
    const topicLink = expectLink(graph, ITEM_ID, CONVERSATION_TOPIC_ID);
    expect(hasText(topicLink.metadata, CONVERSATION_TOPIC_ID)).toBe(true);

    const specWhen = {
      kind: 'npc-knows',
      actorId: ACTOR_ID,
      topicId: SPEC_TOPIC_ID,
    };
    const specEntry = variant(specWhen);
    const roomDescription = block([specEntry]);
    const specGraph = await graphFor({ description: roomDescription });
    expectLink(specGraph, ROOM_ID, ACTOR_ID);
    const specTopicLink = expectLink(specGraph, ROOM_ID, SPEC_TOPIC_ID);
    expect(nodeOf(specGraph, SPEC_TOPIC_ID).metadata['node_type']).toBe(
      'spec-topic',
    );
    expect(hasText(specTopicLink.metadata, SPEC_TOPIC_ID)).toBe(true);
  });

  it('CT-GRAPH-03: an npc-knows variant with no topic node links only the actor, carrying the topic as metadata', async () => {
    const openTopicId = 'topic-open-namespace-only';
    const when = {
      kind: 'npc-knows',
      actorId: ACTOR_ID,
      topicId: openTopicId,
    };
    const entry = variant(when);
    const refusalText = block([entry]);
    const graph = await graphFor({ itemOverrides: { refusalText } });

    expect(
      graph.nodes.some((node) => node.label === openTopicId),
      'the open-namespace topicId has no node',
    ).toBe(false);
    const actorLinks = linksBetween(graph, ITEM_ID, ACTOR_ID);
    expect(actorLinks).toHaveLength(1);
    expect(actorLinks[0]?.relation).not.toBe('contains');
    expect(hasText(actorLinks[0]?.metadata, openTopicId)).toBe(true);
    expect(hasText(actorLinks[0]?.metadata, 'npc-knows')).toBe(true);

    const byId = nodeMap(graph);
    const dangling = linksFrom(graph, ITEM_ID).filter(
      (link) => !byId.has(link.target),
    );
    expect(dangling, 'no dangling topic link may be emitted').toEqual([]);
    const labelledTargets = targetLabels(graph, linksFrom(graph, ITEM_ID));
    expect(labelledTargets).not.toContain(openTopicId);
  });

  it('CT-GRAPH-04: an in-node variant condition links the source to the actor and the conversation node', async () => {
    const when = { kind: 'in-node', actorId: ACTOR_ID, nodeId: 'node-alpha' };
    const entry = variant(when);
    const description = block([entry]);
    const graph = await graphFor({ description });

    const actorLink = expectLink(graph, ROOM_ID, ACTOR_ID);
    expect(hasText(actorLink.metadata, 'in-node')).toBe(true);
    expect(hasText(actorLink.metadata, ACTOR_ID)).toBe(true);
    const nodeLink = expectLink(graph, ROOM_ID, 'node-alpha');
    expect(hasText(nodeLink.metadata, 'in-node')).toBe(true);
    expect(hasText(nodeLink.metadata, 'node-alpha')).toBe(true);
  });

  it('CT-GRAPH-05: a counter-at-least variant condition emits a counter-threshold self-edge carrying key and value', async () => {
    const when = {
      kind: 'counter-at-least',
      key: 'counter-variant',
      value: 3,
    };
    const entry = variant(when);
    const unlockText = block([entry]);
    const graph = await graphFor({ itemOverrides: { unlockText } });

    const item = nodeOf(graph, ITEM_ID);
    const selfEdges = graph.links.filter(
      (link) =>
        link.source === item.id &&
        link.target === item.id &&
        link.relation === 'counter-threshold',
    );
    expect(selfEdges).toHaveLength(1);
    expect(selfEdges[0]?.metadata['key']).toBe('counter-variant');
    expect(selfEdges[0]?.metadata['value']).toBe(3);
  });

  it('CT-GRAPH-06: existing-kind variant conditions emit their existing links through the enumerator', async () => {
    const itemEntry = variant(
      { kind: 'has-item', itemId: OTHER_ITEM_ID },
      'Item variant text.',
    );
    const topicEntry = variant(
      { kind: 'topic-complete', topicId: SPEC_TOPIC_ID },
      'Topic variant text.',
    );
    const description = block([itemEntry, topicEntry]);
    const graph = await graphFor({ description });

    const itemLink = expectLink(graph, ROOM_ID, OTHER_ITEM_ID);
    expect(itemLink.relation).toBe('references-item');
    expect(itemLink.metadata['conditionKind']).toBe('has-item');

    const topicLink = expectLink(graph, ROOM_ID, SPEC_TOPIC_ID);
    expect(topicLink.relation).toBe('references-topic');
    expect(topicLink.metadata['conditionKind']).toBe('topic-complete');
  });

  it('CT-GRAPH-06 two-phase: a flag named only by a variant condition appears as a flag node', async () => {
    const entry = variant(flagSet('flag-variant-only'));
    const description = block([entry]);
    const graph = await graphFor({ description });

    const flagNode = nodeOf(graph, 'flag-variant-only');
    expect(flagNode.metadata['node_type']).toBe('flag');
    expect(flagNode.metadata['namedBy']).toBe('description');
    const link = expectLink(graph, ROOM_ID, 'flag-variant-only');
    expect(link.relation).toBe('requires-flag');
  });

  it('CT-GRAPH-08: a flag-set in a topic response variant registers the flag node and its requires-flag edge', async () => {
    const flag = 'flag-topic-response-variant';
    const responses = [block([variant(flagSet(flag))], 'Topic default.')];
    const graph = await graphFor({ topicResponses: responses });

    const flagNode = nodeOf(graph, flag);
    expect(flagNode.metadata['node_type']).toBe('flag');
    expect(flagNode.metadata['namedBy']).toBe('responses');
    const link = expectLink(graph, CONVERSATION_TOPIC_ID, flag);
    expect(link.relation).toBe('requires-flag');
  });

  it('CT-GRAPH-07: variant field ranks 10-14 decide namedBy among prose fields, and effects (3) outranks a description variant (10)', async () => {
    const description = block([
      flagEntry('flag-rank-desc'),
      flagEntry('flag-priority-effects'),
    ]);
    const itemOverrides = {
      useText: {
        success: proseBlock('flag-rank-desc'),
        blocked: proseBlock('flag-rank-use'),
      },
      interactionText: {
        success: proseBlock('flag-rank-use'),
        blocked: proseBlock('flag-rank-interaction'),
      },
      refusalText: block([
        flagEntry('flag-rank-interaction'),
        flagEntry('flag-rank-refusal'),
      ]),
      unlockText: proseBlock('flag-rank-refusal'),
    };
    const conversationEffects = [
      { kind: 'set-flag', flag: 'flag-priority-effects', value: true },
    ];
    const graph = await graphFor({
      description,
      itemOverrides,
      conversationEffects,
    });

    const namedByOf = (flag: string): unknown =>
      nodeOf(graph, flag).metadata['namedBy'];
    // Adjacent-rank pairs pin the decided order 10 < 11 < 12 < 13 < 14:
    // description beats useText, useText beats interactionText,
    // interactionText beats refusalText, refusalText beats unlockText.
    expect(namedByOf('flag-rank-desc')).toBe('description');
    expect(namedByOf('flag-rank-use')).toBe('useText');
    expect(namedByOf('flag-rank-interaction')).toBe('interactionText');
    expect(namedByOf('flag-rank-refusal')).toBe('refusalText');
    // description (10) loses to the effects field (3) naming the same flag.
    expect(namedByOf('flag-priority-effects')).toBe('effects');
  });
});
