// UK-35..UK-37: the interaction graph's unlock-key producers
// (content-toolchain.md §8). Every graph is built through the pinned in-memory
// seams (buildCatalogues, emitCatalogueIndexed, buildLineIndex,
// emitInteractionGraph) from the shared graph fixture; no filesystem,
// generated file, browser, wall clock or network is touched.
import { describe, expect, it } from 'vitest';
import {
  AREA_PATH,
  graphCardSet,
  graphFrom,
  type GraphLink,
  type GraphNode,
  type InteractionGraph,
} from '../fixtures/interactionGraph';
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

// The shared fixture is modified in memory only: the area card's item and room
// collections are shallow-copied before mutation, everything else stays
// declared.
function areaCard(mutate: (items: Data[], rooms: Data[]) => void): CardSet {
  const cards = graphCardSet();
  return {
    cards: cards.cards.map((card) => {
      if (card.path !== AREA_PATH) return card;
      const items = recordsOf(card.data['items']);
      const rooms = recordsOf(card.data['rooms']);
      mutate(items, rooms);
      return { ...card, data: { ...card.data, items, rooms } };
    }),
  };
}

function itemOf(items: readonly Data[]): Data {
  const found = items.find((entry) => entry['id'] === TARGET_ID);
  if (found === undefined)
    throw new Error(`fixture item '${TARGET_ID}' is missing`);
  return found;
}

function roomOf(rooms: readonly Data[], id: string): Data {
  const found = rooms.find((entry) => entry['id'] === id);
  if (found === undefined) throw new Error(`fixture room '${id}' is missing`);
  return found;
}

function unlockKeysOn(rows: readonly Data[]): CardSet {
  return areaCard((items) => {
    itemOf(items)['unlockKeys'] = rows;
  });
}

function nodeOf(graph: InteractionGraph, label: string): GraphNode {
  const found = graph.nodes.find((node) => node.label === label);
  expect(found, `graph must emit a node labelled '${label}'`).toBeDefined();
  if (found === undefined) throw new Error('unreachable after assertion');
  return found;
}

function edgeBetween(
  graph: InteractionGraph,
  target: string,
  relation: string,
): GraphLink {
  const sourceId = nodeOf(graph, KEY_ID).id;
  const targetId = nodeOf(graph, target).id;
  const found = graph.links.find(
    (link) =>
      link.source === sourceId &&
      link.target === targetId &&
      link.relation === relation,
  );
  expect(
    found,
    `expected a '${relation}' edge from '${KEY_ID}' to '${target}'`,
  ).toBeDefined();
  if (found === undefined) throw new Error('unreachable after assertion');
  return found;
}

describe('unlock-key interaction graph producers (UK-35..UK-37, content-toolchain.md §8)', () => {
  it('UK-35: a set-flag row is a sets-flag edge anchored on the key, a row with no effect adds none', async () => {
    const effects = [
      { kind: 'set-flag', flag: 'unlock-graph-flag', value: true },
    ];
    const graph = await graphFrom(unlockKeysOn([{ itemId: KEY_ID, effects }]));
    const edge = edgeBetween(graph, 'unlock-graph-flag', 'sets-flag');
    expect(edge.metadata['effectKind']).toBe('set-flag');
    expect(edge.metadata['flag']).toBe('unlock-graph-flag');
    expect(edge.metadata['value']).toBe(true);
    expect(edge.source_file).toBe('src/content/authored/items.ts');
    expect(edge.source_location).toMatch(/^L\d+$/u);

    const noEffect = await graphFrom(unlockKeysOn([{ itemId: KEY_ID }]));
    const keyNode = nodeOf(noEffect, KEY_ID).id;
    expect(
      noEffect.links.filter(
        (link) => link.source === keyNode && link.relation === 'sets-flag',
      ),
      'a row without effects contributes no sets-flag edge',
    ).toEqual([]);
  });

  it('UK-36: a row emits acts-on from the key to the target and anchors its effect on the key', async () => {
    const effects = [
      { kind: 'set-flag', flag: 'unlock-acts-on-flag', value: true },
    ];
    const graph = await graphFrom(unlockKeysOn([{ itemId: KEY_ID, effects }]));

    edgeBetween(graph, TARGET_ID, 'acts-on');
    const effectEdge = edgeBetween(graph, 'unlock-acts-on-flag', 'sets-flag');
    expect(effectEdge.source).not.toBe(effectEdge.target);
    const targetNode = nodeOf(graph, TARGET_ID);
    expect(
      graph.links.some(
        (link) =>
          link.source === targetNode.id && link.target === targetNode.id,
      ),
      'the target must not draw a self-loop',
    ).toBe(false);
  });

  it('UK-37: FIELD_PRIORITY carries an unlockKeys entry that outranks a weaker field', async () => {
    const unlockRank = FIELD_PRIORITY['unlockKeys'];
    expect(
      typeof unlockRank,
      "FIELD_PRIORITY must carry an 'unlockKeys' entry",
    ).toBe('number');

    // A flag named only by an unlockKeys effect proves the field registers.
    const soloFlag = 'unlock-solo-flag';
    const solo = await graphFrom(
      unlockKeysOn([
        {
          itemId: KEY_ID,
          effects: [{ kind: 'set-flag', flag: soloFlag, value: true }],
        },
      ]),
    );
    expect(nodeOf(solo, soloFlag).metadata['namedBy']).toBe('unlockKeys');

    // Competing with `description` (a weaker text field) proves the ranking,
    // not only registration: the strongest naming field wins the citation.
    const sharedFlag = 'unlock-priority-flag';
    const graph = await graphFrom(
      areaCard((items, rooms) => {
        itemOf(items)['unlockKeys'] = [
          {
            itemId: KEY_ID,
            effects: [{ kind: 'set-flag', flag: sharedFlag, value: true }],
          },
        ];
        roomOf(rooms, 'room-binary-hall')['description'] = {
          default: 'A hall of five type bins.',
          variants: [
            {
              when: { kind: 'flag-set', flag: sharedFlag },
              text: 'A hall lit by the opened lock.',
            },
          ],
        };
      }),
    );
    edgeBetween(graph, sharedFlag, 'sets-flag');
    expect(nodeOf(graph, sharedFlag).metadata['namedBy']).toBe('unlockKeys');
  });
});
