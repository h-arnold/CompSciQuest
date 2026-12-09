// Red tests for the graph's flag producers: the code-owned interaction tables
// shared with the flag-graph gate, the engine unlock verbs, quiz onPass and
// onFail effects and card targetedUses effects. Every assertion runs through
// injected in-memory cards, tables and ContentIo fakes; no filesystem or
// browser is touched.
import { describe, expect, it } from 'vitest';
import {
  AREA_PATH,
  compactCardFiles,
  graphCardSet,
  graphFrom,
  loadCliSeam,
  memoryIo,
  tableSources,
  tableSourcesWithWildcardPut,
  type GraphLink,
  type GraphNode,
  type InteractionGraph,
} from '../fixtures/interactionGraph';
import { XOR_ONE_DISH } from '../fixtures/booleProducers';

type Graph = InteractionGraph;

const INSTRUMENT_ID = 'scenery-shade-hangers';

// The shared graph fixture with the PUT row's scenery instrument declared on
// its room card; the fixture itself is not changed.
function graphCardSetWithSceneryInstrument(): ReturnType<typeof graphCardSet> {
  const base = graphCardSet();
  return {
    cards: base.cards.map((card) => {
      if (card.path !== AREA_PATH) return card;
      const rooms = Array.isArray(card.data['rooms'])
        ? (card.data['rooms'] as readonly Record<string, unknown>[])
        : [];
      return {
        ...card,
        data: {
          ...card.data,
          rooms: rooms.map((room) =>
            room['id'] === 'room-sort-bay'
              ? {
                  ...room,
                  scenery: [
                    {
                      id: INSTRUMENT_ID,
                      aliases: ['shade hangers'],
                      description: 'The shade hangers hold the sequence.',
                    },
                  ],
                }
              : room,
          ),
        },
      };
    }),
  };
}

function nodeOf(graph: Graph, label: string): GraphNode {
  const found = graph.nodes.find((node) => node.label === label);
  expect(found, `graph must emit a node labelled '${label}'`).toBeDefined();
  if (found === undefined) throw new Error('unreachable after assertion');
  return found;
}

function targetLabels(graph: Graph, links: readonly GraphLink[]): string[] {
  const byId = new Map(graph.nodes.map((node) => [node.id, node]));
  return links.map((link) => byId.get(link.target)?.label ?? link.target);
}

function hasText(value: unknown, text: string): boolean {
  return String(JSON.stringify(value)).includes(text);
}

function edgeBetween(
  graph: Graph,
  source: string,
  target: string,
  relation: string,
): GraphLink {
  const sourceId = nodeOf(graph, source).id;
  const targetId = nodeOf(graph, target).id;
  const found = graph.links.find(
    (link) =>
      link.source === sourceId &&
      link.target === targetId &&
      link.relation === relation,
  );
  expect(
    found,
    `expected a '${relation}' edge from '${source}' to '${target}'`,
  ).toBeDefined();
  if (found === undefined) throw new Error('unreachable after assertion');
  return found;
}

describe('code-owned flag producers in the interaction graph', () => {
  it('IG-28: table rows emit item flag edges and cite the table file', async () => {
    const graph = await graphFrom(graphCardSet(), tableSources());
    for (const flag of ['plate-seated', 'cache-calibrated']) {
      const node = nodeOf(graph, flag);
      expect(node.metadata['node_type']).toBe('flag');
      expect(node.source_file).toBe('src/core/commands/interactionTables.ts');
    }
    expect(nodeOf(graph, 'plate-seated').source_location).toBe('L3');
    expect(nodeOf(graph, 'cache-calibrated').source_location).toBe('L8');
    const setEdge = edgeBetween(
      graph,
      'item-sort-plate',
      'plate-seated',
      'sets-flag',
    );
    expect(setEdge.metadata['producer']).toBe('interaction-table');
    expect(setEdge.metadata['table']).toBe('USE_INTERACTIONS');
    expect(setEdge.metadata['roomId']).toBe('room-sort-bay');
    const putEdge = edgeBetween(
      graph,
      'item-register-cache',
      'cache-calibrated',
      'sets-flag',
    );
    expect(putEdge.metadata['table']).toBe('AUTHORED_USES');
    edgeBetween(graph, 'item-sort-plate', 'bins-labelled', 'requires-flag');
    edgeBetween(
      graph,
      'item-register-cache',
      'container-unlocked:item-plate-mount',
      'requires-flag',
    );
  });

  it('IG-34: a wildcard put row does not shift item-bearing table citations', async () => {
    const sources = tableSourcesWithWildcardPut();
    const text = sources.interactionTablesText ?? '';
    const lineOf = (itemId: string): string => {
      const index = text
        .split('\n')
        .findIndex((line) => line.includes(`itemId: '${itemId}'`));
      expect(
        index,
        `table text must declare itemId '${itemId}'`,
      ).toBeGreaterThanOrEqual(0);
      return `L${index + 1}`;
    };
    const graph = await graphFrom(graphCardSet(), sources);

    // The wildcard row has no itemId line, so item-bearing rows keep their
    // lines: the expectation is derived from the fixture text, not hard-coded.
    expect(nodeOf(graph, 'plate-seated').source_location).toBe(
      lineOf('item-sort-plate'),
    );
    expect(nodeOf(graph, 'cache-calibrated').source_location).toBe(
      lineOf('item-register-cache'),
    );

    // The wildcard row's flag has no item anchor: it either gets the shared L1
    // fallback or no node at all, never another row's itemId line.
    const wildcard = graph.nodes.find(
      (node) => node.label === 'wildcard-chute-seated',
    );
    if (wildcard !== undefined) {
      expect(wildcard.source_location).toBe('L1');
    }
    expect(
      ['item-sort-plate', 'item-register-cache', 'scenery-shade-hangers'].map(
        (itemId) => lineOf(itemId),
      ),
    ).not.toContain(wildcard?.source_location);
  });

  it('BSP-GRAPH-01: a TAKE_INTERACTIONS row emits a sets-flag edge from the taken item', async () => {
    const graph = await graphFrom(graphCardSet(), {
      ...tableSources(),
      takeInteractions: [
        {
          itemId: 'item-register-cache',
          roomId: 'room-binary-hall',
          groupFlag: XOR_ONE_DISH,
        },
      ],
    });
    const flag = nodeOf(graph, XOR_ONE_DISH);
    expect(flag.metadata['node_type']).toBe('flag');
    const edge = edgeBetween(
      graph,
      'item-register-cache',
      XOR_ONE_DISH,
      'sets-flag',
    );
    expect(edge.metadata['producer']).toBe('interaction-table');
    expect(edge.metadata['table']).toBe('TAKE_INTERACTIONS');
    expect(edge.metadata['roomId']).toBe('room-binary-hall');
  });

  it('IG-29: engine unlock flags get a producer edge from the item', async () => {
    const graph = await graphFrom(graphCardSet(), tableSources());
    const flag = nodeOf(graph, 'container-unlocked:item-plate-mount');
    expect(flag.metadata['node_type']).toBe('flag');
    const edge = edgeBetween(
      graph,
      'item-plate-mount',
      'container-unlocked:item-plate-mount',
      'sets-flag',
    );
    expect(edge.metadata['producer']).toBe('engine-unlock-verb');
  });

  it('IG-30: unknown table rows invent nothing and card-named flags keep their citation', async () => {
    const graph = await graphFrom(graphCardSet(), tableSources());
    expect(
      graph.nodes.some((node) => node.label === 'ghost-flag'),
      'a row with no item or room node must not create a flag node',
    ).toBe(false);
    const cardFlag = nodeOf(graph, 'bins-labelled');
    expect(cardFlag.metadata['namedBy']).toBe('requirements');
    expect(cardFlag.source_file).toBe('src/content/authored/puzzles.ts');
  });

  it('IG-31: the CLI forwards sources to the graph emitter', async () => {
    const runCli = await loadCliSeam();
    const run = memoryIo(compactCardFiles());
    const result = runCli(['graph'], run.io, tableSources());
    expect(result.exitCode).toBe(0);
    const written = run.writes.find(
      (write) => write.path === 'graphify-out/interactions/graph.json',
    )?.text;
    expect(written, 'the graph command must write the graph').toBeDefined();
    const parsed = JSON.parse(written ?? '{}') as {
      nodes: { label: string }[];
    };
    expect(parsed.nodes.some((node) => node.label === 'ghost-flag')).toBe(
      false,
    );
  });

  it('IG-32: a scenery instrument anchors its table row on the room', async () => {
    const graph = await graphFrom(graphCardSet(), tableSources());
    const node = nodeOf(graph, 'dressing-ordered');
    expect(node.source_file).toBe('src/core/commands/interactionTables.ts');
    expect(node.source_location).toBe('L13');
    expect(node.metadata['namedBy']).toBe('PUT_INTERACTIONS');
    const edge = edgeBetween(
      graph,
      'room-sort-bay',
      'dressing-ordered',
      'sets-flag',
    );
    expect(edge.metadata['producer']).toBe('interaction-table');
    expect(edge.metadata['instrumentId']).toBe('scenery-shade-hangers');
    expect(edge.metadata['roomId']).toBe('room-sort-bay');
  });

  it('IG-32: a declared scenery instrument anchors its table row effect edges on the scenery node', async () => {
    const graph = await graphFrom(
      graphCardSetWithSceneryInstrument(),
      tableSources(),
    );

    const flag = nodeOf(graph, 'dressing-ordered');
    expect(flag.source_file).toBe('src/core/commands/interactionTables.ts');
    expect(flag.source_location).toBe('L13');
    expect(flag.metadata['namedBy']).toBe('PUT_INTERACTIONS');

    const edge = edgeBetween(
      graph,
      INSTRUMENT_ID,
      'dressing-ordered',
      'sets-flag',
    );
    expect(edge.metadata['producer']).toBe('interaction-table');
    expect(edge.metadata['table']).toBe('PUT_INTERACTIONS');
    expect(edge.metadata['roomId']).toBe('room-sort-bay');

    const roomId = nodeOf(graph, 'room-sort-bay').id;
    const flagId = flag.id;
    const roomAnchored = graph.links.some(
      (link) =>
        link.source === roomId &&
        link.target === flagId &&
        link.relation === 'sets-flag',
    );
    expect(
      roomAnchored,
      'the row must not fall back to the room anchor once the scenery is declared',
    ).toBe(false);
  });

  it('IG-21: a targetedUses set-flag effect produces an explicit sets-flag edge', async () => {
    const graph = await graphFrom(graphCardSet());
    const edge = graph.links.find(
      (link) =>
        link.relation === 'sets-flag' &&
        link.source === nodeOf(graph, 'item-sort-plate').id &&
        link.target === nodeOf(graph, 'plate-aligned').id,
    );
    expect(
      edge,
      'the card effect must be queryable as a sets-flag edge, not only as acts-on metadata',
    ).toBeDefined();
    expect(edge?.metadata['effectKind']).toBe('set-flag');
    expect(edge?.metadata['flag']).toBe('plate-aligned');
    expect(edge?.metadata['value']).toBe(true);
    expect(edge?.source_file).toBe('src/content/authored/items.ts');
    expect(edge?.source_location).toMatch(/^L\d+$/u);
  });

  it('IG-27: a table row and a card targeted use setting the same flag merge into one edge', async () => {
    const graph = await graphFrom(graphCardSet(), {
      ...tableSources(),
      useInteractions: [
        {
          itemId: 'item-sort-plate',
          targetId: 'item-plate-mount',
          roomId: 'room-sort-bay',
          flags: ['plate-aligned'],
          requires: [],
        },
      ],
    });
    const itemId = nodeOf(graph, 'item-sort-plate').id;
    const flagId = nodeOf(graph, 'plate-aligned').id;
    const edges = graph.links.filter(
      (link) =>
        link.source === itemId &&
        link.target === flagId &&
        link.relation === 'sets-flag',
    );
    expect(edges, 'the pair must stay a single edge').toHaveLength(1);
    expect(edges[0]?.metadata['producer']).toBe('interaction-table');
    expect(edges[0]?.metadata['effectKind']).toBe('set-flag');
    expect(edges[0]?.metadata['flag']).toBe('plate-aligned');
  });

  it('IG-33: quiz effects produce flag, topic and consequence edges', async () => {
    const graph = await graphFrom(graphCardSet());
    const quiz = nodeOf(graph, 'quiz-data-types');
    const edges = graph.links.filter((link) => link.source === quiz.id);
    const questions = edges.filter(
      (edge) => edge.relation === 'contains-question',
    );
    expect(targetLabels(graph, questions)).toEqual([
      'q-data-types-1',
      'q-data-types-2',
    ]);
    const passEdge = edgeBetween(
      graph,
      'quiz-data-types',
      'quiz-passed:quiz-data-types',
      'sets-flag',
    );
    expect(passEdge.metadata['effectKind']).toBe('set-flag');
    edgeBetween(graph, 'quiz-data-types', 'data-types', 'references-topic');
    const selfEdges = edges.filter((edge) => edge.source === edge.target);
    expect(
      selfEdges.some((edge) => edge.relation === 'life-loss'),
      'the onFail life loss must be a self edge',
    ).toBe(true);
    expect(
      graph.links.some((link) =>
        hasText(link.metadata, 'Which type holds a whole number?'),
      ),
      'question prose must not create an edge',
    ).toBe(false);
  });
});
