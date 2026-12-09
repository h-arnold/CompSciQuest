// UL-06, UL-07: the interaction graph and the flag-graph gate follow the
// unified-locking rename (unified-locking §3/§6.7; content-toolchain.md §4
// flag-graph, §8). Every graph is built through the pinned in-memory seams from
// the shared graph fixture; the card set is a declared test literal and no
// filesystem, generated file, browser, wall clock or network is touched.
import { describe, expect, it } from 'vitest';
import {
  AREA_PATH,
  graphCardSet,
  graphFrom,
  tableSources,
  type GraphLink,
  type GraphNode,
  type InteractionGraph,
} from '../fixtures/interactionGraph';
import {
  HAZARDS_PATH,
  PUZZLES_PATH,
  cardText,
  conformingCardSet,
  loadValidation,
  withCard,
} from '../fixtures/contentToolchain';
import { FIELD_PRIORITY } from '../../tools/content/graph/types';

type Data = Record<string, unknown>;
type CardSet = ReturnType<typeof graphCardSet>;

const TARGET_ID = 'item-plate-mount';
const KEY_ID = 'item-register-cache';

function isRecord(value: unknown): value is Data {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function recordsOf(value: unknown): Data[] {
  return Array.isArray(value)
    ? value.filter(isRecord).map((entry) => ({ ...entry }))
    : [];
}

// The shared fixture is modified in memory only: the area card's item
// collection is shallow-copied before mutation, everything else stays declared.
function areaCard(mutate: (items: Data[]) => void): CardSet {
  const cards = graphCardSet();
  return {
    cards: cards.cards.map((card) => {
      if (card.path !== AREA_PATH) return card;
      const items = recordsOf(card.data['items']);
      mutate(items);
      return { ...card, data: { ...card.data, items } };
    }),
  };
}

function itemOf(items: readonly Data[]): Data {
  const found = items.find((entry) => entry['id'] === TARGET_ID);
  if (found === undefined)
    throw new Error(`fixture item '${TARGET_ID}' is missing`);
  return found;
}

function nodeOf(graph: InteractionGraph, label: string): GraphNode {
  const found = graph.nodes.find((node) => node.label === label);
  expect(found, `graph must emit a node labelled '${label}'`).toBeDefined();
  if (found === undefined) throw new Error('unreachable after assertion');
  return found;
}

function edgeBetween(
  graph: InteractionGraph,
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

describe('unified locking in the interaction and flag graphs (UL-06, UL-07)', () => {
  it('UL-06: unlockedBy replaces unlockKeys in the graph and keeps rank 8 in FIELD_PRIORITY', async () => {
    const graph = await graphFrom(
      areaCard((items) => {
        itemOf(items)['unlockedBy'] = [KEY_ID];
      }),
    );

    edgeBetween(graph, KEY_ID, TARGET_ID, 'acts-on');
    expect(
      FIELD_PRIORITY['unlockedBy'],
      "FIELD_PRIORITY must carry the renamed 'unlockedBy' entry",
    ).toBe(8);
    expect(
      FIELD_PRIORITY['unlockKeys'],
      'the removed unlockKeys entry must not survive',
    ).toBeUndefined();
  });

  it('UL-07: ENGINE_PRODUCED_PREFIXES is [unlocked:] in the graph and the flag-graph gate', async () => {
    // Graph side: an engine unlock flag named by a table row gets its producer
    // edge from the item, and the old prefixed spelling does not.
    const graph = await graphFrom(graphCardSet(), tableSources());
    const flag = nodeOf(graph, `unlocked:${TARGET_ID}`);
    expect(flag.metadata['node_type']).toBe('flag');
    const edge = edgeBetween(
      graph,
      TARGET_ID,
      `unlocked:${TARGET_ID}`,
      'sets-flag',
    );
    expect(edge.metadata['producer']).toBe('engine-unlock-verb');

    // Gate side: a requires entry on the engine-produced prefix is accepted,
    // while the retired door/container spellings are now orphan requirements.
    const { validateCommand } = await loadValidation();
    const cards = conformingCardSet();
    const hazards = cardText(cards, HAZARDS_PATH).replace(
      'flag: cooling-fitted',
      () => `flag: unlocked:${KEY_ID}`,
    );
    const puzzles = cardText(cards, PUZZLES_PATH).replace(
      'flag: bins-labelled',
      () => `flag: door-unlocked:${KEY_ID}`,
    );
    const findings = validateCommand(
      withCard(withCard(cards, HAZARDS_PATH, hazards), PUZZLES_PATH, puzzles),
    ).findings.filter((finding) => finding.gate === 'flag-graph');
    // Findings quote the whole flag key, so the quoted token distinguishes
    // `unlocked:<id>` from `door-unlocked:<id>` exactly; substring matching
    // cannot, because the old key contains the new one.
    const messages = findings.map((finding) => finding.message).join('\n');
    expect(messages, 'the renamed prefix is engine-produced').not.toContain(
      `'unlocked:${KEY_ID}'`,
    );
    expect(messages, 'the old prefix is no longer engine-produced').toContain(
      `'door-unlocked:${KEY_ID}'`,
    );
  });
});
