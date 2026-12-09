// Red tests for the duck authoring marker and its toolchain path (D3/D5, V1;
// content-toolchain.md §2/§4/§5; application-and-ui.md §3.2; areas.md §3).
// Every card is an in-memory string: no YAML card, file or fixture is written.
import { describe, expect, it } from 'vitest';
import {
  ROOMS_PATH,
  cardText,
  conformingCardSet,
  findingText,
  generatedFile,
  loadAdapt,
  loadGenerator,
  loadSchema,
  parsedCard,
  parsedSet,
  withCard,
  type CardSet,
} from '../fixtures/contentToolchain';
import {
  collectedFlag,
  duckBundle,
  DUCK_ITEM_ID,
  makeDuckGame,
  markedItem,
  unmarkedItem,
} from '../fixtures/ducks';
import { scopedAliases } from '../fixtures/aliases';

const ITEMS_PATH = 'src/content/authored/items.ts';
const OWNER_ANCHOR = '    initialRoom: room-binary-hall';
const SOURCE_ITEM = 'item-register-cache';

function markedRoomsCard(
  value = 'duck',
  placement: 'top' | 'authoring' = 'top',
): CardSet {
  const cards = conformingCardSet();
  const base = cardText(cards, ROOMS_PATH);
  expect(base, 'the fixture item must carry the initialRoom anchor').toContain(
    OWNER_ANCHOR,
  );
  const marker =
    placement === 'top'
      ? `${OWNER_ANCHOR}\n    collection: ${value}`
      : `${OWNER_ANCHOR}\n    authoring:\n      collection: ${value}`;
  return withCard(
    cards,
    ROOMS_PATH,
    base
      .replace(SOURCE_ITEM, () => DUCK_ITEM_ID)
      .replace(OWNER_ANCHOR, () => marker),
  );
}

async function parsedSetOf(cards: CardSet) {
  const { parseCardSet } = await loadSchema();
  const result = parseCardSet(cards);
  expect(result.findings, 'the card must parse before it is adapted').toEqual(
    [],
  );
  return parsedSet(
    ...Object.entries(result.parsed).map(([path, data]) =>
      parsedCard(path, data),
    ),
  );
}

describe('duck collection authoring (content-toolchain.md §2/§4/§5, areas.md §3)', () => {
  it('DUCK-01: a plain top-level collection: duck key parses with no shape finding', async () => {
    const { parseCardSet } = await loadSchema();

    const result = parseCardSet(markedRoomsCard('duck', 'top'));

    expect(
      result.findings,
      'the Zod item shape must accept the literal duck marker (D3/D4)',
    ).toEqual([]);
    const items = (result.parsed[ROOMS_PATH]?.['items'] ??
      []) as readonly Record<string, unknown>[];
    const marked = items.find((entry) => entry['id'] === DUCK_ITEM_ID);
    expect(
      marked?.['collection'],
      'the marker must remain available to the adapter',
    ).toBe('duck');
  });

  it('DUCK-06: any other marker value is rejected with a shape finding', async () => {
    const { parseCardSet } = await loadSchema();

    const result = parseCardSet(markedRoomsCard('goose', 'top'));

    expect(
      result.findings.length,
      'only the literal duck may be a collection marker; other values must fail the shape gate (D3/D4)',
    ).toBeGreaterThan(0);
    const reported = findingText(result.findings).toLowerCase();
    expect(
      reported.includes('collection') || reported.includes('duck'),
      'the finding must name the collection marker or its allowed value',
    ).toBe(true);
  });

  it('DUCK-02: a marker under authoring: is dropped and is not a collection marker', async () => {
    const cards = markedRoomsCard('duck', 'authoring');
    const { parseCardSet } = await loadSchema();
    expect(parseCardSet(cards).findings).toEqual([]);

    const { bundleOf } = await loadAdapt();
    const item = bundleOf(await parsedSetOf(cards)).items.getById(DUCK_ITEM_ID);
    expect(item, 'the item itself must still be adapted').toBeDefined();
    expect(
      item,
      'a key under authoring: must not become a runtime collection marker (content-toolchain.md §5)',
    ).not.toHaveProperty('collection');

    const { generateContent } = await loadGenerator();
    const generated = generateContent(await parsedSetOf(cards));
    expect(generated.ok, 'generation must still succeed').toBe(true);
    expect(
      generatedFile(generated.files, ITEMS_PATH),
      'generation must drop the authoring-block key',
    ).not.toContain('"collection"');
  });

  it('DUCK-03: the adapter maps a marked card onto ItemDefinition.collection and keeps declaration order', async () => {
    const { bundleOf } = await loadAdapt();

    const bundle = bundleOf(await parsedSetOf(markedRoomsCard('duck', 'top')));
    const item = bundle.items.getById(DUCK_ITEM_ID);
    expect(item, 'the marked item must be adapted').toBeDefined();
    expect(
      item,
      'adapt.ts must copy the marker to the optional ItemDefinition.collection field (application-and-ui.md §3.2)',
    ).toHaveProperty('collection', 'duck');
    expect(
      bundle.items.all.map((entry) => entry.id),
      'the adapter must preserve the declared item order',
    ).toEqual([DUCK_ITEM_ID]);
  });

  it('DUCK-04: generation emits the marker with no timestamp and in declaration order', async () => {
    const cards = conformingCardSet();
    const base = cardText(cards, ROOMS_PATH);
    const second = `  - id: ${DUCK_ITEM_ID}
    name: CLIVE
    aliases: [clive]
    portable: true
    description: A tiny yellow resin duckling.
    initialRoom: room-binary-hall
    collection: duck
`;
    const { parseCardSet } = await loadSchema();
    const parsed = parseCardSet(
      withCard(cards, ROOMS_PATH, `${base}${second}`),
    );
    expect(parsed.findings).toEqual([]);
    const { generateContent } = await loadGenerator();
    const generated = generateContent(
      parsedSet(
        ...Object.entries(parsed.parsed).map(([path, data]) =>
          parsedCard(path, data),
        ),
      ),
    );

    expect(generated.ok).toBe(true);
    const itemsText = generatedFile(generated.files, ITEMS_PATH);
    expect(itemsText, 'the marker must reach generated items.ts').toContain(
      '"collection":"duck"',
    );
    expect(
      itemsText.indexOf(SOURCE_ITEM),
      'the first declared item must stay first',
    ).toBeLessThan(itemsText.indexOf(DUCK_ITEM_ID));
    expect(
      itemsText,
      'generated content must not carry a timestamp (content-toolchain.md §5)',
    ).not.toMatch(/\b20\d\d-\d\d-\d\d/u);
  });

  it('DUCK-05: an unmarked item gains no marker, no tally contribution and no collection flag', async () => {
    const { bundleOf } = await loadAdapt();
    const bundle = bundleOf(await parsedSetOf(conformingCardSet()));
    const item = bundle.items.getById(SOURCE_ITEM);
    expect(item, 'the ordinary item must still be adapted').toBeDefined();
    expect(item).not.toHaveProperty('collection');

    const clive = unmarkedItem({
      name: 'CLIVE',
      aliases: scopedAliases('clive'),
    });
    const game = await makeDuckGame(duckBundle([clive]));
    game.submit('take clive');
    expect(
      game.savedStates.at(-1)?.flags,
      'an unmarked item must never write a collection flag (D3)',
    ).not.toHaveProperty(collectedFlag(DUCK_ITEM_ID));
  });

  it('DUCK-07: no game logic hard-codes a duck ID; the tally follows the bundle', async () => {
    const first = await makeDuckGame(duckBundle([markedItem()]));
    expect(first.game.getViewData()).toHaveProperty('ducksTotal', 1);

    const otherId = 'item-duck-other';
    const second = await makeDuckGame(
      duckBundle([markedItem({ id: otherId })]),
    );
    expect(second.game.getViewData()).toHaveProperty('ducksTotal', 1);
    expect(
      (second.game.getViewData() as { ducksCollected?: number }).ducksCollected,
      'a different synthetic ID must start with a zero tally',
    ).toBe(0);

    const none = await makeDuckGame(duckBundle([]));
    expect(none.game.getViewData()).toHaveProperty('ducksTotal', 0);
  });
});
