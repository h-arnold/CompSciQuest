// TP-SCH-01..08: schema shape and canonical-bundle adaptation of the generic
// `targetedPuts` item field (targeted-puts plan §2.1/§2.3/§2.7/§3/§4 Slice 1;
// content-toolchain.md §2/§4). Every card is an in-memory synthetic string: no
// YAML card under docs/content is read and no file is written.
import { describe, expect, it } from 'vitest';
import {
  findingText,
  loadAdapt,
  loadSchema,
  parsedCard,
  parsedSet,
  type CardSet,
  type Finding,
  type ParsedCardSet,
} from '../fixtures/contentToolchain';

const TARGET_ID = 'item-target';
const ROOM_ID = 'room-alpha';

function roomsCard(itemExtra = ''): CardSet {
  return {
    files: [
      {
        path: 'zone-alpha/rooms.yaml',
        text: `kind: area
areaId: zone-alpha

definition:
  id: area-alpha
  worldId: world-alpha
  name: Area Alpha
  startRoomId: ${ROOM_ID}
  lives: 3

worlds:
  - id: world-alpha
    name: World Alpha
    areaIds: [area-alpha]
    startAreaId: area-alpha
    lives: 3

rooms:
  - id: ${ROOM_ID}
    title: Room Alpha
    description: A synthetic room.
    exits: []
    score: 0

items:
  - id: ${TARGET_ID}
    name: Synthetic target
    aliases: [target]
    portable: false
    description: A synthetic target.
    initialRoom: ${ROOM_ID}
${itemExtra}`,
      },
    ],
  };
}

function targetedPuts(rows: string): string {
  return `    targetedPuts:\n${rows}`;
}

async function findingsOf(cards: CardSet): Promise<readonly Finding[]> {
  const { parseCardSet } = await loadSchema();
  return parseCardSet(cards).findings;
}

async function parsedCardsOf(cards: CardSet): Promise<ParsedCardSet> {
  const { parseCardSet } = await loadSchema();
  const result = parseCardSet(cards);
  expect(
    result.findings,
    'the synthetic card must parse cleanly before it is adapted',
  ).toEqual([]);
  return parsedSet(
    ...Object.entries(result.parsed).map(([path, data]) =>
      parsedCard(path, data),
    ),
  );
}

// Reads the not-yet-declared authoring field without forcing ItemDefinition.
function targetedPutsOf(entry: unknown): unknown {
  const record =
    typeof entry === 'object' && entry !== null
      ? (entry as Record<string, unknown>)
      : undefined;
  return record?.['targetedPuts'];
}

describe('targeted-put item shape and adaptation (TP-SCH, content-toolchain.md §2/§4)', () => {
  it('TP-SCH-01: a targetedPuts row parses with no finding and reaches the canonical item', async () => {
    const parsed = await parsedCardsOf(
      roomsCard(targetedPuts(`      - roomId: ${ROOM_ID}\n`)),
    );
    const { bundleOf } = await loadAdapt();

    const item = bundleOf(parsed).items.getById(TARGET_ID);

    expect(item, 'the target item must be adapted').toBeDefined();
    expect(
      targetedPutsOf(item),
      'adapt.ts must copy the authored row onto the canonical ItemDefinition (plan §4 Slice 1)',
    ).toEqual([{ roomId: ROOM_ID }]);
  });

  it('TP-SCH-02: an item card without targetedPuts materialises no key', async () => {
    const parsed = await parsedCardsOf(roomsCard());
    const { bundleOf } = await loadAdapt();

    const item = bundleOf(parsed).items.getById(TARGET_ID);

    expect(item, 'the ordinary item must be adapted').toBeDefined();
    expect(
      'targetedPuts' in (item ?? {}),
      'an absent optional field must not be materialised (plan §4 Slice 1)',
    ).toBe(false);
  });

  it('TP-SCH-03: an empty targetedPuts array is copied verbatim', async () => {
    const parsed = await parsedCardsOf(roomsCard('    targetedPuts: []\n'));
    const { bundleOf } = await loadAdapt();

    const item = bundleOf(parsed).items.getById(TARGET_ID);

    expect(
      targetedPutsOf(item),
      'an authored empty array must stay an empty array, not vanish',
    ).toEqual([]);
  });

  it('TP-SCH-04: a row missing roomId is a shape finding at targetedPuts.<m>.roomId', async () => {
    const findings = await findingsOf(
      roomsCard(targetedPuts('      - itemId: item-other\n')),
    );

    expect(findings, 'the card must be rejected').toHaveLength(1);
    expect(findingText(findings)).toContain('items.0.targetedPuts.0.roomId');
  });

  it('TP-SCH-05: targetedPuts as a mapping is a shape finding at items.<n>.targetedPuts', async () => {
    const findings = await findingsOf(
      roomsCard(`    targetedPuts:\n      roomId: ${ROOM_ID}\n`),
    );

    expect(findings, 'the card must be rejected').toHaveLength(1);
    expect(findingText(findings)).toContain(
      'Invalid card shape at items.0.targetedPuts',
    );
  });

  it('TP-SCH-06: a non-mapping effects entry is a shape finding at effects.<k>', async () => {
    const findings = await findingsOf(
      roomsCard(
        targetedPuts(
          `      - roomId: ${ROOM_ID}\n        effects:\n          - not-a-mapping\n`,
        ),
      ),
    );

    expect(findings, 'the card must be rejected').toHaveLength(1);
    expect(findingText(findings)).toContain('items.0.targetedPuts.0.effects.0');
  });

  it('TP-SCH-07: a numeric itemId is a shape finding naming itemId', async () => {
    const findings = await findingsOf(
      roomsCard(
        targetedPuts(`      - roomId: ${ROOM_ID}\n        itemId: 7\n`),
      ),
    );

    expect(findings, 'the row must be rejected').toHaveLength(1);
    expect(findingText(findings)).toContain('items.0.targetedPuts.0.itemId');
  });

  it('TP-SCH-07: a non-boolean destroysItem is a shape finding naming destroysItem', async () => {
    const findings = await findingsOf(
      roomsCard(
        targetedPuts(
          `      - roomId: ${ROOM_ID}\n        destroysItem: 'yes'\n`,
        ),
      ),
    );

    expect(findings, 'the row must be rejected').toHaveLength(1);
    expect(findingText(findings)).toContain(
      'items.0.targetedPuts.0.destroysItem',
    );
  });

  it('TP-SCH-08: targetedPuts null is a null-walk finding, not an accepted value', async () => {
    const findings = await findingsOf(roomsCard('    targetedPuts: null\n'));

    expect(findingText(findings)).toContain(
      "Optional field 'targetedPuts' must be omitted, not set to null",
    );
  });
});
