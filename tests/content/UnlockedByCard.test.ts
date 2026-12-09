// UL-03..UL-05, UL-12, UL-13: the unified-locking item fields `unlockedBy` and
// `unlockText`, and the content-ids gate that follows the rename
// (unified-locking §2.2/§3; content-toolchain.md §2/§4; areas.md §7). Every
// card is an in-memory synthetic string: no YAML card under docs/content is
// read and no file is written.
import { describe, expect, it } from 'vitest';
import {
  findingText,
  loadAdapt,
  loadSchema,
  loadValidation,
  parsedCard,
  parsedSet,
  type CardSet,
  type Finding,
  type ParsedCardSet,
} from '../fixtures/contentToolchain';

const TARGET_ID = 'item-target';
const KEY_A_ID = 'item-key-a';
const KEY_B_ID = 'item-key-b';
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
${itemExtra}
  - id: ${KEY_A_ID}
    name: Synthetic key a
    aliases: [key a]
    portable: true
    description: A synthetic key.
    initialRoom: ${ROOM_ID}
  - id: ${KEY_B_ID}
    name: Synthetic key b
    aliases: [key b]
    portable: true
    description: Another synthetic key.
    initialRoom: ${ROOM_ID}
`,
      },
    ],
  };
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

async function gateFindingsOf(cards: CardSet): Promise<readonly Finding[]> {
  const { parseCardSet } = await loadSchema();
  const { validateCards } = await loadValidation();
  const parsed = parseCardSet(cards);
  expect(parsed.findings, 'the synthetic card must parse cleanly').toEqual([]);
  return validateCards({
    cards: Object.entries(parsed.parsed).map(([path, data]) => ({
      path,
      data,
    })),
  });
}

describe('unified-locking item fields (UL-03..UL-05, UL-12, UL-13)', () => {
  it('UL-03: unlockedBy adapts verbatim and unlockText survives; unlockKeys is gone from ItemDefinition', async () => {
    const parsed = await parsedCardsOf(
      roomsCard(`    unlockedBy: [${KEY_A_ID}, ${KEY_B_ID}]
    unlockText: The target clicks open.`),
    );
    const { bundleOf } = await loadAdapt();

    const item = bundleOf(parsed).items.getById(TARGET_ID);

    expect(item, 'the target item must be adapted').toBeDefined();
    expect(
      item?.unlockedBy,
      'adapt.ts must copy the authored key list onto ItemDefinition',
    ).toEqual([KEY_A_ID, KEY_B_ID]);
    expect(item?.unlockText).toBe('The target clicks open.');
    expect(
      'unlockKeys' in (item ?? {}),
      'the removed unlockKeys field must not reach the canonical item',
    ).toBe(false);
  });

  it('UL-04: a dangling, empty or self-naming unlockedBy entry is a content-ids finding; a declared key is clean', async () => {
    const dangling = await gateFindingsOf(
      roomsCard(`    fixture: container
    unlockedBy: [item-nope, ${KEY_A_ID}]`),
    );
    expect(dangling, 'one finding for the dangling entry only').toHaveLength(1);
    expect(dangling[0]?.gate).toBe('content-ids');
    expect(dangling[0]?.message).toContain('item-nope');

    const self = await gateFindingsOf(
      roomsCard(`    fixture: container
    unlockedBy: [${TARGET_ID}, ${KEY_A_ID}]`),
    );
    expect(self, 'only the self-reference is rejected').toHaveLength(1);
    expect(self[0]?.gate).toBe('content-ids');
    expect(self[0]?.message).toContain(TARGET_ID);

    // The schema rejects an empty string, so the gate's defensive branch is
    // exercised by handing validateCards a parsed card directly.
    const { validateCards } = await loadValidation();
    const empty = validateCards(
      parsedSet(
        parsedCard('zone-alpha/rooms.yaml', {
          kind: 'area',
          areaId: 'zone-alpha',
          rooms: [
            {
              id: ROOM_ID,
              title: 'Room Alpha',
              description: 'A synthetic room.',
              exits: [],
              score: 0,
            },
          ],
          items: [
            {
              id: TARGET_ID,
              name: 'Synthetic target',
              aliases: ['target'],
              portable: false,
              description: 'A synthetic target.',
              initialRoom: ROOM_ID,
              fixture: 'container',
              unlockedBy: [''],
            },
            {
              id: KEY_A_ID,
              name: 'Synthetic key a',
              aliases: ['key a'],
              portable: true,
              description: 'A synthetic key.',
              initialRoom: ROOM_ID,
            },
          ],
        }),
      ),
    );
    expect(empty, 'one finding for the empty entry').toHaveLength(1);
    expect(empty[0]?.gate).toBe('content-ids');

    const clean = await gateFindingsOf(
      roomsCard(`    fixture: container
    unlockedBy: [${KEY_A_ID}, ${KEY_B_ID}]`),
    );
    expect(clean, 'declared non-self keys are a legal declaration').toEqual([]);
  });

  it('UL-05: unlockedBy: [] is valid and declares a lock that accepts no key', async () => {
    const parsed = await parsedCardsOf(roomsCard('    unlockedBy: []\n'));
    const { bundleOf } = await loadAdapt();

    const item = bundleOf(parsed).items.getById(TARGET_ID);

    expect(
      item?.unlockedBy,
      'an explicit empty list declares a lock that accepts nothing and must survive',
    ).toEqual([]);
    expect(
      await gateFindingsOf(
        roomsCard('    fixture: container\n    unlockedBy: []\n'),
      ),
    ).toEqual([]);
  });

  it('UL-12: a duplicate ID in one unlockedBy list is one content-ids finding; distinct IDs are clean', async () => {
    const duplicate = await gateFindingsOf(
      roomsCard(`    fixture: container
    unlockedBy: [${KEY_A_ID}, ${KEY_A_ID}]`),
    );
    expect(
      duplicate,
      'the duplicate pair is reported once, not once per entry',
    ).toHaveLength(1);
    expect(duplicate[0]?.gate).toBe('content-ids');

    const distinct = await gateFindingsOf(
      roomsCard(`    fixture: container
    unlockedBy: [${KEY_A_ID}, ${KEY_B_ID}]`),
    );
    expect(distinct, 'two distinct keys are a legal declaration').toEqual([]);
  });

  it('UL-13: a lingering unlockKeys key is one content-ids finding pointing at unlockedBy', async () => {
    const findings = await gateFindingsOf(
      roomsCard(`    unlockKeys:
      - itemId: ${KEY_A_ID}`),
    );

    expect(findings, 'one finding for the removed field').toHaveLength(1);
    expect(findings[0]?.gate).toBe('content-ids');
    expect(findingText(findings)).toMatch(/unlockKeys/u);
    expect(findingText(findings)).toMatch(/unlockedBy/u);
  });
});
