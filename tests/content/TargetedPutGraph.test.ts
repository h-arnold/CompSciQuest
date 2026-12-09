// TP-GRA-01..07: the interaction graph's targeted-put producers. Every graph is
// built through the pinned in-memory seams (buildCatalogues, emitCatalogueIndexed,
// buildLineIndex, emitInteractionGraph) from the shared graph fixture; no
// filesystem, generated file, browser, wall clock or network is touched.
import { describe, expect, it } from 'vitest';
import {
  AREA_PATH,
  graphCardSet,
  graphFrom,
  type GraphLink,
  type GraphNode,
  type InteractionGraph,
} from '../fixtures/interactionGraph';

type Graph = InteractionGraph;
type Data = Record<string, unknown>;
type CardSet = ReturnType<typeof graphCardSet>;

const TARGET_ID = 'item-plate-mount';
const PUT_ITEM_ID = 'item-register-cache';
const ROOM_ID = 'room-sort-bay';

function isRecord(value: unknown): value is Data {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function recordsOf(value: unknown): Data[] {
  return Array.isArray(value)
    ? value.filter(isRecord).map((entry) => ({ ...entry }))
    : [];
}

// The shared fixture is modified in memory only: the area card's item and room
// collections are shallow-copied before mutation, everything else stays as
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

function itemOf(items: readonly Data[], id: string): Data {
  const found = items.find((entry) => entry['id'] === id);
  if (found === undefined) throw new Error(`fixture item '${id}' is missing`);
  return found;
}

function roomOf(rooms: readonly Data[], id: string): Data {
  const found = rooms.find((entry) => entry['id'] === id);
  if (found === undefined) throw new Error(`fixture room '${id}' is missing`);
  return found;
}

function putRows(rows: readonly Data[]): CardSet {
  return areaCard((items) => {
    itemOf(items, TARGET_ID)['targetedPuts'] = rows;
  });
}

function addTargetedUse(items: Data[], itemId: string, row: Data): void {
  const item = itemOf(items, itemId);
  const uses = Array.isArray(item['targetedUses']) ? item['targetedUses'] : [];
  item['targetedUses'] = [...uses, row];
}

function addExitCondition(
  rooms: Data[],
  roomId: string,
  condition: Data,
): void {
  const room = roomOf(rooms, roomId);
  const exits = recordsOf(room['exits']);
  const exit = exits[0];
  if (exit === undefined)
    throw new Error(`fixture room '${roomId}' has no exit`);
  const conditions = Array.isArray(exit['conditions'])
    ? exit['conditions']
    : [];
  exit['conditions'] = [...conditions, condition];
  room['exits'] = exits;
}

function nodeOf(graph: Graph, label: string): GraphNode {
  const found = graph.nodes.find((node) => node.label === label);
  expect(found, `graph must emit a node labelled '${label}'`).toBeDefined();
  if (found === undefined) throw new Error('unreachable after assertion');
  return found;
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

describe('targeted-put interaction graph producers (targeted-puts plan §4 Slice 3)', () => {
  it('TP-GRA-01: a specific set-flag effect is a sets-flag edge from itemId citing items.ts', async () => {
    const effects = [{ kind: 'set-flag', flag: 'put-flag', value: true }];
    const graph = await graphFrom(
      putRows([{ itemId: PUT_ITEM_ID, roomId: ROOM_ID, effects }]),
    );
    const edge = edgeBetween(graph, PUT_ITEM_ID, 'put-flag', 'sets-flag');
    expect(edge.metadata['effectKind']).toBe('set-flag');
    expect(edge.metadata['flag']).toBe('put-flag');
    expect(edge.metadata['value']).toBe(true);
    expect(edge.source_file).toBe('src/content/authored/items.ts');
    expect(edge.source_location).toMatch(/^L\d+$/u);
  });

  it('TP-GRA-02: a wildcard set-flag effect is anchored on the declaring target', async () => {
    const graph = await graphFrom(
      putRows([
        {
          roomId: ROOM_ID,
          effects: [
            { kind: 'set-flag', flag: 'wildcard-put-flag', value: true },
          ],
        },
      ]),
    );
    const edge = edgeBetween(
      graph,
      TARGET_ID,
      'wildcard-put-flag',
      'sets-flag',
    );
    expect(edge.metadata['effectKind']).toBe('set-flag');
  });

  it('TP-GRA-03: a specific row emits acts-on with targetId, roomId, requires and effects', async () => {
    const effects = [{ kind: 'set-flag', flag: 'acts-on-flag', value: true }];
    const graph = await graphFrom(
      putRows([{ itemId: PUT_ITEM_ID, roomId: ROOM_ID, effects }]),
    );
    const edge = edgeBetween(graph, PUT_ITEM_ID, TARGET_ID, 'acts-on');
    expect(edge.metadata['targetId']).toBe(TARGET_ID);
    expect(edge.metadata['roomId']).toBe(ROOM_ID);
    expect(edge.metadata['requires']).toEqual([]);
    expect(edge.metadata['effects']).toEqual(effects);
  });

  it('TP-GRA-04: a wildcard row emits no acts-on edge and no target self-loop', async () => {
    // The set-flag edge proves the row was processed; the wildcard has no
    // acting item, so no acts-on edge may leave the target.
    const graph = await graphFrom(
      putRows([
        {
          roomId: ROOM_ID,
          effects: [
            { kind: 'set-flag', flag: 'wildcard-anchor-flag', value: true },
          ],
        },
      ]),
    );
    edgeBetween(graph, TARGET_ID, 'wildcard-anchor-flag', 'sets-flag');
    const targetId = nodeOf(graph, TARGET_ID).id;
    const actsOn = graph.links.filter((link) => link.relation === 'acts-on');
    expect(
      actsOn.some((link) => link.source === targetId),
      'a wildcard row has no acting item',
    ).toBe(false);
    expect(
      actsOn.some(
        (link) => link.source === targetId && link.target === targetId,
      ),
      'a wildcard row must not emit a target-to-target self-loop',
    ).toBe(false);
  });

  it('TP-GRA-05: a flag named only by a targetedPuts effect is a targetedPuts flag node', async () => {
    const graph = await graphFrom(
      putRows([
        {
          roomId: ROOM_ID,
          effects: [{ kind: 'set-flag', flag: 'only-put-flag', value: true }],
        },
      ]),
    );
    const node = nodeOf(graph, 'only-put-flag');
    expect(node.metadata['node_type']).toBe('flag');
    expect(node.metadata['namedBy']).toBe('targetedPuts');
    expect(node.source_file).toBe('src/content/authored/items.ts');
    expect(node.source_location).toMatch(/^L\d+$/u);
    expect(node.metadata['card_path']).toBe(AREA_PATH);
  });

  it('TP-GRA-06: FIELD_PRIORITY ranks targetedUses over targetedPuts over preconditions', async () => {
    const sharedFlag = 'rank-shared-flag';
    const preconditionFlag = 'rank-precondition-flag';
    const graph = await graphFrom(
      areaCard((items, rooms) => {
        // The put row is declared on the first item, before the use row's
        // item: only a strictly stronger targetedUses rank replaces the
        // registration the put row made first.
        itemOf(items, PUT_ITEM_ID)['targetedPuts'] = [
          {
            roomId: ROOM_ID,
            effects: [{ kind: 'set-flag', flag: sharedFlag, value: true }],
          },
        ];
        addTargetedUse(items, 'item-sort-plate', {
          targetId: PUT_ITEM_ID,
          roomId: ROOM_ID,
          effects: [{ kind: 'set-flag', flag: sharedFlag, value: true }],
        });
        // A second fresh flag is named by a put row and by an exit
        // precondition, and by nothing else.
        itemOf(items, TARGET_ID)['targetedPuts'] = [
          {
            roomId: ROOM_ID,
            effects: [
              { kind: 'set-flag', flag: preconditionFlag, value: true },
            ],
          },
        ];
        addExitCondition(rooms, 'room-binary-hall', {
          kind: 'flag-set',
          flag: preconditionFlag,
        });
      }),
    );

    // Both fields name the shared flag; targetedUses (7) outranks puts (8).
    edgeBetween(graph, PUT_ITEM_ID, sharedFlag, 'sets-flag');
    edgeBetween(graph, 'item-sort-plate', sharedFlag, 'sets-flag');
    expect(nodeOf(graph, sharedFlag).metadata['namedBy']).toBe('targetedUses');

    // targetedPuts (8) outranks preconditions (9).
    edgeBetween(graph, TARGET_ID, preconditionFlag, 'sets-flag');
    expect(nodeOf(graph, preconditionFlag).metadata['namedBy']).toBe(
      'targetedPuts',
    );
  });

  it('TP-GRA-07: a wildcard grant-item effect is anchored on the declaring target', async () => {
    const graph = await graphFrom(
      putRows([
        {
          roomId: ROOM_ID,
          effects: [{ kind: 'grant-item', itemId: PUT_ITEM_ID }],
        },
      ]),
    );
    const edge = edgeBetween(graph, TARGET_ID, PUT_ITEM_ID, 'grants-item');
    expect(edge.metadata['effectKind']).toBe('grant-item');
    expect(edge.metadata['itemId']).toBe(PUT_ITEM_ID);
  });

  it('a transfer-item effect is a transfers-item edge keeping its effectKind', async () => {
    const graph = await graphFrom(
      putRows([
        {
          roomId: ROOM_ID,
          effects: [
            {
              kind: 'transfer-item',
              itemId: PUT_ITEM_ID,
              fromOwnerId: TARGET_ID,
              toOwnerId: ROOM_ID,
            },
          ],
        },
      ]),
    );
    const edge = edgeBetween(graph, TARGET_ID, PUT_ITEM_ID, 'transfers-item');
    expect(edge.metadata['effectKind']).toBe('transfer-item');
    expect(edge.metadata['itemId']).toBe(PUT_ITEM_ID);
  });

  it('a remove-item effect is a removes-item edge keeping its effectKind', async () => {
    const graph = await graphFrom(
      putRows([
        {
          roomId: ROOM_ID,
          effects: [{ kind: 'remove-item', itemId: PUT_ITEM_ID }],
        },
      ]),
    );
    const edge = edgeBetween(graph, TARGET_ID, PUT_ITEM_ID, 'removes-item');
    expect(edge.metadata['effectKind']).toBe('remove-item');
    expect(edge.metadata['itemId']).toBe(PUT_ITEM_ID);
  });
});
