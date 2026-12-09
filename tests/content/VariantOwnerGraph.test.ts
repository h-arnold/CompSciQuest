// TC-10/TC-11: scenery and topic variants join the same graph phases as room
// and item variants (docs/feature-plans/scoped-names-and-variants.md §4.1;
// content-toolchain.md §8). Flag registration goes through the shared
// enumerator and condition edges through the one linksForCondition hub, which
// the nested `all` condition proves by emitting each child's links.
// Cards are in-memory literals built by the variant fixture.
import { describe, expect, it } from 'vitest';
import {
  graphFrom,
  type GraphLink,
  type GraphNode,
  type InteractionGraph,
} from '../fixtures/interactionGraph';
import {
  parsedCard,
  parsedSet,
  type ParsedCardSet,
} from '../fixtures/contentToolchain';
import {
  AREA_ID,
  CONVERSATION_TOPIC_ID,
  ROOM_ID,
  VARIANT_ROOMS_PATH,
  WORLD_ID,
  block,
  flagSet,
  variant,
  variantRoomCards,
  type Data,
  type VariantCardOptions,
} from '../fixtures/variantText';

const SCENERY_ID = 'scenery-alpha-rail';

function asRecord(value: unknown): Data | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Data)
    : undefined;
}

// The variant room card with one scenery entry added to its room.
function cardsWithScenery(
  options: VariantCardOptions,
  scenery: readonly Data[],
): ParsedCardSet {
  const base = variantRoomCards(options);
  return parsedSet(
    ...base.cards.map((card) => {
      if (card.path !== VARIANT_ROOMS_PATH) return card;
      const rooms: readonly unknown[] = Array.isArray(card.data['rooms'])
        ? card.data['rooms']
        : [];
      return parsedCard(card.path, {
        ...card.data,
        rooms: rooms.map((room) => {
          const record = asRecord(room);
          return record?.['id'] === ROOM_ID ? { ...record, scenery } : room;
        }),
      });
    }),
  );
}

function nodeOf(graph: InteractionGraph, label: string): GraphNode {
  const found = graph.nodes.find((node) => node.label === label);
  expect(found, `graph must emit a node labelled '${label}'`).toBeDefined();
  if (found === undefined) throw new Error('unreachable after assertion');
  return found;
}

function linkBetween(
  graph: InteractionGraph,
  sourceLabel: string,
  targetLabel: string,
): GraphLink {
  const source = nodeOf(graph, sourceLabel);
  const target = nodeOf(graph, targetLabel);
  const found = graph.links.find(
    (link) => link.source === source.id && link.target === target.id,
  );
  expect(found, `${sourceLabel} must link to ${targetLabel}`).toBeDefined();
  if (found === undefined) throw new Error('unreachable after assertion');
  return found;
}

describe('scenery and topic variants in the interaction graph', () => {
  it('TC-10: scenery and topic response variants register their flag nodes under the owner field', async () => {
    const sceneryFlag = 'flag-scenery-variant';
    const topicFlag = 'flag-topic-response-variant';
    const topicResponses = [
      block([variant(flagSet(topicFlag))], 'Topic default.'),
    ];
    const sceneryDescription = block(
      [variant(flagSet(sceneryFlag))],
      'The rail is still.',
    );
    const graph = await graphFrom(
      cardsWithScenery({ topicResponses }, [
        { id: SCENERY_ID, description: sceneryDescription },
      ]),
    );

    const sceneryNode = nodeOf(graph, sceneryFlag);
    expect(sceneryNode.metadata['node_type']).toBe('flag');
    expect(sceneryNode.metadata['namedBy']).toBe('description');
    expect(linkBetween(graph, SCENERY_ID, sceneryFlag).relation).toBe(
      'requires-flag',
    );

    const topicNode = nodeOf(graph, topicFlag);
    expect(topicNode.metadata['node_type']).toBe('flag');
    expect(topicNode.metadata['namedBy']).toBe('responses');
    expect(linkBetween(graph, CONVERSATION_TOPIC_ID, topicFlag).relation).toBe(
      'requires-flag',
    );
  });

  it('TC-11: scenery and topic variant conditions emit the shared hub links, including a nested condition', async () => {
    const flag = 'flag-hub-nested';
    const when = {
      kind: 'all',
      of: [
        flagSet(flag),
        { kind: 'in-area', worldId: WORLD_ID, areaId: AREA_ID },
      ],
    };
    const sharedVariant = variant(when);
    const topicResponses = [block([sharedVariant], 'Topic default.')];
    const sceneryDescription = block([sharedVariant], 'The rail is still.');
    const graph = await graphFrom(
      cardsWithScenery({ topicResponses }, [
        { id: SCENERY_ID, description: sceneryDescription },
      ]),
    );

    for (const source of [SCENERY_ID, CONVERSATION_TOPIC_ID]) {
      const flagLink = linkBetween(graph, source, flag);
      expect(flagLink.relation).toBe('requires-flag');
      expect(flagLink.metadata['conditionKind']).toBe('flag-set');

      const worldLink = linkBetween(graph, source, WORLD_ID);
      expect(worldLink.relation).toBe('in-area');
      expect(worldLink.metadata['conditionKind']).toBe('in-area');
      expect(worldLink.metadata['worldId']).toBe(WORLD_ID);

      const areaLink = linkBetween(graph, source, AREA_ID);
      expect(areaLink.relation).toBe('in-area');
      expect(areaLink.metadata['areaId']).toBe(AREA_ID);
    }
  });
});
