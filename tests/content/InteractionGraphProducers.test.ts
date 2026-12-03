// Red tests for the graph's code-owned flag producers: the interaction tables
// shared with the flag-graph gate, the engine unlock verbs and quiz onPass and
// onFail effects. Every assertion runs through injected in-memory cards,
// tables and ContentIo fakes; no filesystem or browser is touched.
import { describe, expect, it } from 'vitest';
import {
  compactCardFiles,
  graphCardSet,
  graphFrom,
  loadCliSeam,
  memoryIo,
  tableSources,
  type GraphLink,
  type GraphNode,
  type InteractionGraph,
} from '../fixtures/interactionGraph';

type Graph = InteractionGraph;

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
