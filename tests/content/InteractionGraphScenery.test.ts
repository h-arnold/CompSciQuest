// TC-13 and GAP-TC-05: the interaction graph emits one node per declared card
// scenery entry and resolves an interaction row that targets it as an
// `acts-on` edge, so a dangling scenery reference is visible
// (scoped-names-and-variants.md §6; content-toolchain.md §8; user decision
// 2026-12-08).
// In-memory cards and injected table sources only: no generated file, authored
// YAML, filesystem, wall clock or network is touched.
import { describe, expect, it } from 'vitest';
import {
  AREA_PATH,
  buildGraphWithIndex,
  graphCardSet,
  graphFrom,
  type GraphLink,
  type GraphNode,
  type GraphSources,
  type InteractionGraph,
} from '../fixtures/interactionGraph';

type Data = Record<string, unknown>;

const ROOM_ID = 'room-sort-bay';
const ITEM_ID = 'item-sort-plate';
const SCENERY_ID = 'scenery-sort-bay-chute';
const SECOND_SCENERY_ID = 'scenery-sort-bay-tray';

const SCENERY: readonly Data[] = [
  { id: SCENERY_ID, aliases: ['chute'], description: 'A sorting chute.' },
  { id: SECOND_SCENERY_ID, aliases: ['tray'], description: 'A sorting tray.' },
];

// The shared graph fixture with two scenery entries added to one room; the
// fixture itself is not changed.
function cardsWithScenery(): ReturnType<typeof graphCardSet> {
  const base = graphCardSet();
  return {
    cards: base.cards.map((card) => {
      if (card.path !== AREA_PATH) return card;
      const rooms = Array.isArray(card.data['rooms'])
        ? (card.data['rooms'] as readonly Data[])
        : [];
      return {
        ...card,
        data: {
          ...card.data,
          rooms: rooms.map((room) =>
            room['id'] === ROOM_ID ? { ...room, scenery: SCENERY } : room,
          ),
        },
      };
    }),
  };
}

// One code-owned use row whose target is injected, with every other table empty
// so no real table row reaches the graph.
function sources(targetId: string): GraphSources {
  return {
    useInteractions: [
      {
        itemId: ITEM_ID,
        targetId,
        roomId: ROOM_ID,
        flags: ['chute-used'],
        requires: [],
      },
    ],
    authoredUses: [],
    putInteractions: [],
    takeInteractions: [],
  };
}

function nodeOf(graph: InteractionGraph, label: string): GraphNode | undefined {
  return graph.nodes.find((node) => node.label === label);
}

function actsOnLinksTo(
  graph: InteractionGraph,
  label: string,
): readonly GraphLink[] {
  const target = nodeOf(graph, label)?.id;
  return graph.links.filter(
    (link) => link.relation === 'acts-on' && link.target === target,
  );
}

describe('TC-13: an interaction row resolves a card scenery reference', () => {
  it('TC-13: an interaction row targeting card scenery emits acts-on to the scenery node', async () => {
    const graph = await graphFrom(cardsWithScenery(), sources(SCENERY_ID));
    const scenery = nodeOf(graph, SCENERY_ID);
    const item = nodeOf(graph, ITEM_ID);

    expect(
      scenery,
      `the graph must emit a node for '${SCENERY_ID}'`,
    ).toBeDefined();
    const edge = actsOnLinksTo(graph, SCENERY_ID).find(
      (link) => link.source === item?.id,
    );
    expect(
      edge,
      'the row must resolve as an acts-on edge from its item instead of a dangling reference',
    ).toBeDefined();
    expect(edge?.metadata['targetId']).toBe(SCENERY_ID);
  });
});

describe('GAP-TC-05: interaction-graph scenery references', () => {
  it('GAP-TC-05: the graph emits one scenery node per declared card entry', async () => {
    const { graph, index } = await buildGraphWithIndex(
      cardsWithScenery(),
      sources(SCENERY_ID),
    );
    const roomLocation = index[ROOM_ID];
    expect(
      roomLocation?.source_file,
      'the fixture room must be emitted into the generated room catalogue',
    ).toBe('src/content/authored/rooms.ts');

    for (const id of [SCENERY_ID, SECOND_SCENERY_ID]) {
      const matches = graph.nodes.filter((node) => node.label === id);
      expect(matches, `'${id}' must have exactly one node`).toHaveLength(1);
      const node = matches[0];
      expect(node?.metadata['node_type']).toBe('scenery');
      expect(node?.metadata['card_path']).toBe(AREA_PATH);
      expect(
        node?.source_file,
        `'${id}' must cite the generated room catalogue`,
      ).toBe('src/content/authored/rooms.ts');
      expect(
        node?.source_location,
        `'${id}' must cite the owning room entry line, not its own default`,
      ).toBe(roomLocation?.source_location);
    }
  });

  it('GAP-TC-05: an undeclared scenery target leaves no node and no acts-on edge', async () => {
    const graph = await graphFrom(
      cardsWithScenery(),
      sources('scenery-absent'),
    );

    expect(nodeOf(graph, 'scenery-absent')).toBeUndefined();
    expect(
      graph.links.some(
        (link) =>
          link.relation === 'acts-on' &&
          link.metadata['targetId'] === 'scenery-absent',
      ),
      'a dangling scenery reference must not invent an acts-on edge',
    ).toBe(false);
  });
});
