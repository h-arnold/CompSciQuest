// Red tests for the deterministic interaction-graph emitter. Every assertion
// runs through injected in-memory cards and ContentIo fakes; no source, generated
// file, filesystem, wall clock or browser is touched.
import { describe, expect, it } from 'vitest';
import {
  AREA_ID,
  AREA_PATH,
  buildGraphWithIndex,
  compactCardFiles,
  compactCardSet,
  graphCardSet,
  graphFrom,
  loadCliSeam,
  loadGenerateSeam,
  memoryIo,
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

function nodeMap(graph: Graph): Map<string, GraphNode> {
  return new Map(graph.nodes.map((node) => [node.id, node]));
}

function targetLabels(graph: Graph, links: readonly GraphLink[]): string[] {
  const byId = nodeMap(graph);
  return links.map((link) => byId.get(link.target)?.label ?? link.target);
}

function linksFrom(graph: Graph, label: string): readonly GraphLink[] {
  const source = nodeOf(graph, label);
  return graph.links.filter((link) => link.source === source.id);
}

function hasText(value: unknown, text: string): boolean {
  return String(JSON.stringify(value)).includes(text);
}

const EXPECTED_ROOMS_TEXT = [
  '// GENERATED FILE — do not edit. Regenerate with npm run content:generate.',
  "import type { RoomDefinition } from '../RoomDefinition';",
  '',
  'export const rooms: readonly RoomDefinition[] = [',
  '  {"id":"room-binary-hall","title":"Binary Hall","description":"A hall.","exits":[],"entryEffects":[],"score":0}',
  '];',
  '',
].join('\n');

const EXPECTED_ITEMS_TEXT = [
  '// GENERATED FILE — do not edit. Regenerate with npm run content:generate.',
  "import type { ItemDefinition } from '../ItemDefinition';",
  '',
  'export const items: readonly ItemDefinition[] = [',
  '  {"id":"item-register-cache","name":"register cache","aliases":[{"name":"cache","scope":{"kind":"world"}}],"areaId":"area-1-2-1-data-representation","portable":true,"description":"A cache.","initialRoom":"room-binary-hall"}',
  '];',
  '',
].join('\n');

describe('interaction graph (INTERACTION_GRAPH_PLAN.md §Graph shape)', () => {
  it('IG-01: one node per canonical catalogue id across the allowed kinds', async () => {
    const graph = await graphFrom(graphCardSet());
    const labels = graph.nodes.map((node) => node.label);
    const canonical = [
      `world-${AREA_ID}`,
      `area-${AREA_ID}`,
      'room-binary-hall',
      'room-sort-bay',
      'item-register-cache',
      'item-sort-plate',
      'item-plate-mount',
      'npc-archivist',
      'actorstate-ready',
      'topic-data-types',
      'topic-give-token',
      'topic-global',
      'node-data-types',
      'quiz-data-types',
      'q-data-types-1',
      'q-data-types-2',
      'puzzle-sort-types',
      'puzzle-prerequisite',
      'hazard-overheat',
      'hazard-worn-plate',
      'hint-sort-types',
    ];
    for (const id of canonical) {
      expect(
        labels.filter((label) => label === id),
        `${id} must have exactly one node`,
      ).toHaveLength(1);
    }
    expect(
      graph.nodes.find((node) => node.metadata['node_type'] === 'spec-topic'),
    ).toBeDefined();
    expect(new Set(labels).size, 'node labels must be unique').toBe(
      labels.length,
    );
    const allowed = new Set([
      'world',
      'area',
      'room',
      'item',
      'actor',
      'actor-state',
      'conversation-topic',
      'conversation-node',
      'quiz',
      'question',
      'puzzle',
      'hazard',
      'hint-sequence',
      'spec-topic',
      'flag',
    ]);
    for (const node of graph.nodes) {
      expect(
        allowed.has(String(node.metadata['node_type'])),
        `unexpected node kind ${String(node.metadata['node_type'])}`,
      ).toBe(true);
    }
    const byId = nodeMap(graph);
    expect(
      graph.links.some(
        (link) =>
          byId.get(link.target)?.metadata['node_type'] === 'scheduled-event',
      ),
      'scheduled-event edges were not approved',
    ).toBe(false);
  });

  it('IG-02: flag nodes only for canonical names, including nested conditions', async () => {
    const { graph, emissions } = await buildGraphWithIndex(graphCardSet());
    const flags = graph.nodes.filter(
      (node) => node.metadata['node_type'] === 'flag',
    );
    for (const name of [
      'bins-labelled',
      'plate-aligned',
      'data-types-known',
      'topic-opened',
      'hint-unlock-nested',
      'cooling-fitted',
    ]) {
      expect(
        flags.some((node) => hasText(node, name)),
        `flag '${name}' is named in a canonical field and must have a node`,
      ).toBe(true);
    }
    expect(
      flags.some((node) => hasText(node, 'invented-flag')),
      'no canonical field names invented-flag',
    ).toBe(false);
    const texts = new Map(emissions.map((entry) => [entry.path, entry.text]));
    for (const node of flags) {
      const namedBy = String(node.metadata['namedBy'] ?? '');
      expect(
        namedBy.length,
        `${node.label} must record namedBy`,
      ).toBeGreaterThan(0);
      const line = Number(node.source_location.slice(1));
      const cited = texts.get(node.source_file)?.split('\n')[line - 1] ?? '';
      expect(cited, `${node.label} ${namedBy}@L${line}`).toContain(namedBy);
    }
  });

  it('IG-03: the seam refactor leaves generated TypeScript byte identical', async () => {
    const { generateContent } = await loadGenerateSeam();
    const result = generateContent(compactCardSet(), { topicOverlap: false });
    expect(result.ok, 'compact fixture must still generate').toBe(true);
    const rooms = result.files.find(
      (file) => file.path === 'src/content/authored/rooms.ts',
    );
    const items = result.files.find(
      (file) => file.path === 'src/content/authored/items.ts',
    );
    expect(rooms?.text, 'rooms.ts bytes changed').toBe(EXPECTED_ROOMS_TEXT);
    expect(items?.text, 'items.ts bytes changed').toBe(EXPECTED_ITEMS_TEXT);
  });

  it('IG-04: the line index points nodes at generated entries and card paths', async () => {
    const { graph, index, emissions } =
      await buildGraphWithIndex(graphCardSet());
    const item = nodeOf(graph, 'item-register-cache');
    expect(item.source_file).toBe('src/content/authored/items.ts');
    expect(item.source_location).toMatch(/^L\d+$/u);
    expect(item.metadata['card_path']).toBe(AREA_PATH);
    const line = Number(item.source_location.slice(1));
    const location = index['item-register-cache'];
    expect(location?.source_file).toBe('src/content/authored/items.ts');
    expect(Number(location?.source_location.slice(1))).toBe(line);
    const emitted = emissions.find(
      (entry) => entry.path === 'src/content/authored/items.ts',
    );
    expect(emitted?.text.split('\n')[line - 1]).toContain(
      'item-register-cache',
    );
    const topic = graph.nodes.find(
      (node) =>
        node.label === 'topic-data-types' &&
        node.metadata['node_type'] === 'conversation-topic',
    );
    expect(topic?.source_file).toBe(
      'src/content/authored/conversation-topics.ts',
    );
    expect(topic?.source_location).toMatch(/^L\d+$/u);
  });

  it('IG-05: containment edges follow world areaIds and derived area roomIds', async () => {
    const graph = await graphFrom(graphCardSet());
    const worldEdges = linksFrom(graph, `world-${AREA_ID}`);
    expect(targetLabels(graph, worldEdges)).toContain(`area-${AREA_ID}`);
    const roomTargets = targetLabels(
      graph,
      linksFrom(graph, `area-${AREA_ID}`),
    );
    expect(roomTargets).toContain('room-binary-hall');
    expect(roomTargets).toContain('room-sort-bay');
    expect(roomTargets.indexOf('room-binary-hall')).toBeLessThan(
      roomTargets.indexOf('room-sort-bay'),
    );
  });

  it('IG-06: a room exit edge carries direction, target and preconditions', async () => {
    const graph = await graphFrom(graphCardSet());
    const edge = linksFrom(graph, 'room-binary-hall').find(
      (link) => targetLabels(graph, [link])[0] === 'room-sort-bay',
    );
    expect(edge, 'the authored east exit must produce an edge').toBeDefined();
    expect(edge?.metadata['direction']).toBe('east');
    expect(edge?.metadata['targetRoomId']).toBe('room-sort-bay');
    expect(hasText(edge?.metadata, 'bins-labelled')).toBe(true);
    expect(edge?.metadata['blockedText']).toBe('The hatch is sealed.');
  });

  it('IG-07: item ownership follows initialRoom, including a fixture owner', async () => {
    const graph = await graphFrom(graphCardSet());
    const cacheOwners = linksFrom(graph, 'room-binary-hall').filter(
      (link) => targetLabels(graph, [link])[0] === 'item-register-cache',
    );
    expect(cacheOwners).toHaveLength(1);
    expect(hasText(cacheOwners[0]?.metadata, 'room-binary-hall')).toBe(true);
    const fixtureOwners = linksFrom(graph, 'item-plate-mount');
    expect(targetLabels(graph, fixtureOwners)).toContain('item-sort-plate');
    expect(
      linksFrom(graph, 'room-sort-bay').some(
        (link) => targetLabels(graph, [link])[0] === 'item-sort-plate',
      ),
      'no room holds the plate when a non-portable fixture owns it',
    ).toBe(false);
  });

  it('IG-08: a targeted use edge carries target, room, flags and effects', async () => {
    const graph = await graphFrom(graphCardSet());
    const edge = linksFrom(graph, 'item-sort-plate').find(
      (link) => targetLabels(graph, [link])[0] === 'item-register-cache',
    );
    expect(edge).toBeDefined();
    expect(edge?.metadata['targetId']).toBe('item-register-cache');
    expect(edge?.metadata['roomId']).toBe('room-sort-bay');
    expect(edge?.metadata['requires']).toEqual(['bins-labelled']);
    expect(edge?.metadata['effects']).toEqual([
      { kind: 'set-flag', flag: 'plate-aligned', value: true },
    ]);
  });

  it('IG-09: an actor speaks only its bound topics', async () => {
    const graph = await graphFrom(graphCardSet());
    const targets = targetLabels(graph, linksFrom(graph, 'npc-archivist'));
    expect(targets).toContain('topic-data-types');
    expect(targets).toContain('topic-give-token');
    expect(targets).not.toContain('topic-global');
  });

  it('IG-10: node topic edges follow topicIds and mark the default topic', async () => {
    const graph = await graphFrom(graphCardSet());
    const edges = linksFrom(graph, 'node-data-types');
    const targets = targetLabels(graph, edges);
    expect(targets.slice(0, 2)).toEqual([
      'topic-data-types',
      'topic-give-token',
    ]);
    expect(targets).not.toContain('topic-unresolved');
    const defaultEdge = edges.find(
      (link) => targetLabels(graph, [link])[0] === 'topic-data-types',
    );
    expect(defaultEdge?.metadata['defaultTopicId']).toBe('topic-data-types');
  });

  it('IG-11: enter-node and exit-node effects become topic edges', async () => {
    const graph = await graphFrom(graphCardSet());
    const enter = linksFrom(graph, 'topic-data-types').find((link) =>
      hasText(link.metadata, 'enter-node'),
    );
    expect(enter).toBeDefined();
    expect(targetLabels(graph, [enter!])[0]).toBe('node-data-types');
    expect(enter?.metadata['actorId']).toBe('npc-archivist');
    const exit = linksFrom(graph, 'topic-give-token').find((link) =>
      hasText(link.metadata, 'exit-node'),
    );
    expect(exit).toBeDefined();
    expect(exit?.metadata['actorId']).toBe('npc-archivist');
    expect(nodeMap(graph).has(exit!.target)).toBe(true);
  });

  it('IG-12: topics link to quizzes, items and resolved spec topics', async () => {
    const graph = await graphFrom(graphCardSet());
    const fromGive = linksFrom(graph, 'topic-give-token');
    expect(targetLabels(graph, fromGive)).toContain('quiz-data-types');
    expect(targetLabels(graph, fromGive)).toContain('item-register-cache');
    expect(targetLabels(graph, fromGive)).toContain('item-sort-plate');
    const spec = graph.nodes.find(
      (node) => node.metadata['node_type'] === 'spec-topic',
    );
    expect(spec).toBeDefined();
    expect(
      linksFrom(graph, 'topic-data-types').some(
        (link) =>
          link.target === spec?.id && hasText(link.metadata, 'objectIds'),
      ),
      'objectIds resolving to a spec topic must produce an edge',
    ).toBe(true);
  });

  it('IG-13: topic conditions and effects produce room and flag edges', async () => {
    const graph = await graphFrom(graphCardSet());
    const fromTypes = linksFrom(graph, 'topic-data-types');
    expect(targetLabels(graph, fromTypes)).toContain('room-binary-hall');
    expect(
      fromTypes.some(
        (link) =>
          hasText(link.metadata, 'flag-set') &&
          hasText(link.metadata, 'data-types-known'),
      ),
      'nested not(flag-set) must produce a requires-flag edge',
    ).toBe(true);
    expect(
      fromTypes.some(
        (link) =>
          hasText(link.metadata, 'set-flag') &&
          hasText(link.metadata, 'topic-opened'),
      ),
      'set-flag effect must produce a sets-flag edge',
    ).toBe(true);
  });

  it('IG-14: puzzle edges come from canonical conditions and effects only', async () => {
    const graph = await graphFrom(graphCardSet());
    const links = linksFrom(graph, 'puzzle-sort-types');
    const targets = targetLabels(graph, links);
    for (const expected of [
      'item-register-cache',
      'room-sort-bay',
      'room-binary-hall',
      'quiz-data-types',
      'puzzle-prerequisite',
      'hint-sort-types',
    ]) {
      expect(targets, `${expected} must be reached from the puzzle`).toContain(
        expected,
      );
    }
    for (const detail of [
      'bins-labelled',
      'plate-aligned',
      'types-sorted',
      'data-types',
      'hintSequenceId',
    ]) {
      expect(
        links.some((link) => hasText(link.metadata, detail)),
        `puzzle edge metadata must carry '${detail}'`,
      ).toBe(true);
    }
    expect(
      graph.links.some((link) =>
        hasText(link.metadata, 'The first bin is labelled for a whole number.'),
      ),
      'prose clues must not become edges',
    ).toBe(false);
  });

  it('IG-15: hazard edges come from trigger, when, effects and schedule', async () => {
    const graph = await graphFrom(graphCardSet());
    const links = linksFrom(graph, 'hazard-overheat');
    const targets = targetLabels(graph, links);
    expect(targets).toContain('room-binary-hall');
    expect(targets).toContain('room-sort-bay');
    for (const detail of ['cooling-fitted', 'change-lives', 'event-overheat']) {
      expect(
        links.some((link) => hasText(link.metadata, detail)),
        `hazard edge metadata must carry '${detail}'`,
      ).toBe(true);
    }
    const used = linksFrom(graph, 'hazard-worn-plate');
    expect(targetLabels(graph, used)).toContain('item-sort-plate');
    expect(used.some((link) => hasText(link.metadata, 'plate-aligned'))).toBe(
      true,
    );
    expect(
      used.some(
        (link) =>
          hasText(link.metadata, 'change-lives') &&
          hasText(link.metadata, 'The plate slips.'),
      ),
    ).toBe(true);
    expect(
      graph.links.some((link) =>
        hasText(
          link.metadata,
          'The cartridge hums warmly before it overheats.',
        ),
      ),
      'prose telegraphs must not become edges',
    ).toBe(false);
  });

  it('IG-16: hint targets are classified by emitted node kind', async () => {
    const graph = await graphFrom(graphCardSet());
    const links = linksFrom(graph, 'hint-sort-types');
    const targets = targetLabels(graph, links);
    for (const expected of [
      'puzzle-sort-types',
      'quiz-data-types',
      'topic-data-types',
      'room-sort-bay',
      'data-types',
    ]) {
      expect(targets, `${expected} must be reached from the hint`).toContain(
        expected,
      );
    }
    expect(targets).not.toContain('unresolved-hint-id');
    expect(
      links.some((link) => hasText(link.metadata, 'hint-unlock-nested')),
      'nested unlock flag condition must produce a flag edge',
    ).toBe(true);
    expect(
      graph.nodes.some((node) =>
        hasText(node, 'failed-attempts:quiz-data-types'),
      ),
      'counter keys are not flags and must not become nodes',
    ).toBe(false);
  });

  it('IG-17: spec topics cover rooms without carrying score or coverage state', async () => {
    const graph = await graphFrom(graphCardSet());
    const spec = graph.nodes.find(
      (node) => node.metadata['node_type'] === 'spec-topic',
    );
    expect(spec).toBeDefined();
    const targets = targetLabels(graph, linksFrom(graph, spec!.label));
    expect(targets).toContain('room-binary-hall');
    expect(targets).toContain('room-sort-bay');
    expect(
      graph.links.some(
        (link) =>
          hasText(
            link.metadata,
            'The hall teaches and assesses the five types.',
          ) || hasText(link.metadata, 'covered'),
      ),
      'coverage state and evidence are not graph data',
    ).toBe(false);
  });

  it('IG-18: every edge resolves and carries extracted provenance', async () => {
    const graph = await graphFrom(graphCardSet());
    expect(graph.directed).toBe(true);
    expect(graph.multigraph).toBe(false);
    const ids = new Set(graph.nodes.map((node) => node.id));
    const seen = new Set<string>();
    for (const link of graph.links) {
      expect(ids.has(link.source), 'every source resolves').toBe(true);
      expect(ids.has(link.target), 'every target resolves').toBe(true);
      expect(link.confidence).toBe('EXTRACTED');
      expect(link._origin).toBe('derived');
      expect(typeof link.source_file).toBe('string');
      expect(link.source_location).toMatch(/^L\d+$/u);
      const key = `${link.source}|${link.target}|${link.relation}`;
      expect(seen.has(key), `${key} must not be duplicated`).toBe(false);
      seen.add(key);
    }
    for (const node of graph.nodes) {
      expect(typeof node.metadata['node_type']).toBe('string');
      expect(typeof node.metadata['card_path']).toBe('string');
      expect(typeof node.metadata['area_id']).toBe('string');
    }
  });

  it('IG-20: actor-state effects and conditions produce state edges', async () => {
    const graph = await graphFrom(graphCardSet());
    const state = 'content_actorstate_ready';
    expect(
      graph.links.some(
        (link) =>
          link.relation === 'sets-actor-state' &&
          link.source === nodeOf(graph, 'topic-give-token').id &&
          link.target === state,
      ),
      'a set-actor-state effect must produce an edge to the state node',
    ).toBe(true);
    expect(
      graph.links.some(
        (link) =>
          link.relation === 'requires-actor-state' &&
          link.source === nodeOf(graph, 'topic-data-types').id &&
          link.target === state,
      ),
      'an actor-state isActive condition must produce a requires-actor-state edge',
    ).toBe(true);
  });

  it('IG-19: two builds are identical and never sorted by id', async () => {
    const first = await graphFrom(graphCardSet());
    const second = await graphFrom(graphCardSet());
    expect(first.nodes.map((node) => node.id)).toEqual(
      second.nodes.map((node) => node.id),
    );
    expect(first.links).toEqual(second.links);
    expect(JSON.stringify(first)).toBe(JSON.stringify(second));
    const labels = first.nodes.map((node) => node.label);
    expect(labels.indexOf('room-binary-hall')).toBeLessThan(
      labels.indexOf('room-sort-bay'),
    );
    expect(labels.indexOf('q-data-types-1')).toBeLessThan(
      labels.indexOf('q-data-types-2'),
    );
    expect(
      /\b20\d{2}-\d{2}-\d{2}\b/u.test(JSON.stringify(first)),
      'no timestamps may be emitted',
    ).toBe(false);
  });

  it('IG-22: the CLI graph command writes only the graph and rejects unknown commands', async () => {
    const runCli = await loadCliSeam();
    const graphRun = memoryIo(compactCardFiles());
    const graphResult = runCli(['graph'], graphRun.io);
    expect(graphResult.exitCode).toBe(0);
    expect(graphRun.writes.map((write) => write.path)).toEqual([
      'graphify-out/interactions/graph.json',
    ]);
    const unknown = runCli(
      ['unknown-command'],
      memoryIo(compactCardFiles()).io,
    );
    expect(unknown.exitCode).toBe(1);
    expect(unknown.stderr.join('\n')).toContain('usage:');
    const generateRun = memoryIo(compactCardFiles());
    const generated = runCli(['generate'], generateRun.io);
    expect(generated.exitCode).toBe(0);
    expect(generateRun.writes.map((write) => write.path)).toContain(
      'src/content/authored/rooms.ts',
    );
    expect(generateRun.writes.map((write) => write.path)).toContain(
      'graphify-out/interactions/graph.json',
    );
  });

  it('IG-26: the graph reuses the validated build and never parses prose', async () => {
    const { build, emissions } = await buildGraphWithIndex(compactCardSet());
    const { generateContent } = await loadGenerateSeam();
    const generated = generateContent(compactCardSet(), {
      topicOverlap: false,
    });
    const builtRooms = build.catalogues.rooms;
    expect(builtRooms).toHaveLength(1);
    const expected = emissions.find(
      (entry) => entry.path === 'src/content/authored/rooms.ts',
    );
    expect(
      generated.files.find(
        (file) => file.path === 'src/content/authored/rooms.ts',
      )?.text,
    ).toBe(expected?.text);
    const graph = await graphFrom(graphCardSet());
    expect(graph.links.every((link) => link.confidence === 'EXTRACTED')).toBe(
      true,
    );
    for (const prose of [
      'Look for the label on the first bin.',
      'Match each sample to its type bin.',
      'The plate feels loose.',
    ]) {
      expect(
        graph.links.some((link) => hasText(link.metadata, prose)),
        `prose '${prose}' must not create an edge`,
      ).toBe(false);
    }
  });
});
