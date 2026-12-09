// UK-01..UK-05: schema shape and canonical-bundle adaptation of the
// `unlockKeys` item field (application-and-ui.md §3.2; content-toolchain.md
// §2/§4/§5; areas.md §7). Every card is an in-memory synthetic string: no YAML
// card under docs/content is read and no file is written.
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

describe('unlockKeys item shape and adaptation (UK-01..UK-05, content-toolchain.md §2/§4/§5)', () => {
  it('UK-01: declared rows parse with no finding and reach the canonical item verbatim', async () => {
    const parsed = await parsedCardsOf(
      roomsCard(`    unlockKeys:
      - itemId: ${KEY_A_ID}
        text: The target turns for key a.
      - itemId: ${KEY_B_ID}
        effects:
          - { kind: set-flag, flag: unlock-row-flag, value: true }`),
    );
    const { bundleOf } = await loadAdapt();

    const item = bundleOf(parsed).items.getById(TARGET_ID);

    expect(item, 'the target item must be adapted').toBeDefined();
    // Exact equality pins declaration order and proves no `authoring:`
    // metadata or invented key reaches the bundle (content-toolchain.md §5).
    expect(
      item?.unlockKeys,
      'adapt.ts must copy the authored rows onto the canonical ItemDefinition',
    ).toEqual([
      { itemId: KEY_A_ID, text: 'The target turns for key a.' },
      {
        itemId: KEY_B_ID,
        effects: [{ kind: 'set-flag', flag: 'unlock-row-flag', value: true }],
      },
    ]);
  });

  it('UK-02: an item card without unlockKeys materialises no key', async () => {
    const parsed = await parsedCardsOf(roomsCard());
    const { bundleOf } = await loadAdapt();

    const item = bundleOf(parsed).items.getById(TARGET_ID);

    expect(item, 'the ordinary item must be adapted').toBeDefined();
    expect(
      'unlockKeys' in (item ?? {}),
      'an absent optional field must stay undefined, not become [] or null',
    ).toBe(false);
  });

  it('UK-03: an empty unlockKeys array is copied verbatim, not omitted', async () => {
    const parsed = await parsedCardsOf(roomsCard('    unlockKeys: []\n'));
    const { bundleOf } = await loadAdapt();

    const item = bundleOf(parsed).items.getById(TARGET_ID);

    expect(
      item?.unlockKeys,
      'an explicit empty array declares a lock that accepts nothing and must survive',
    ).toEqual([]);
  });

  it('UK-04: malformed rows are shape findings at the card path and item entry', async () => {
    const cases = [
      {
        label: 'row without itemId',
        rows: '      - text: Missing key.',
        expected: 'items.0.unlockKeys.0.itemId',
      },
      {
        label: 'empty itemId',
        rows: "      - itemId: ''",
        expected: 'items.0.unlockKeys.0.itemId',
      },
      {
        label: 'non-string itemId',
        rows: '      - itemId: 7',
        expected: 'items.0.unlockKeys.0.itemId',
      },
      {
        label: 'effects not an array',
        rows: `      - itemId: ${KEY_A_ID}
        effects: not-an-array`,
        expected: 'items.0.unlockKeys.0.effects',
      },
      {
        label: 'non-string text',
        rows: `      - itemId: ${KEY_A_ID}
        text: 7`,
        expected: 'items.0.unlockKeys.0.text',
      },
    ] as const;
    const results = await Promise.all(
      cases.map((entry) =>
        findingsOf(roomsCard(`    unlockKeys:\n${entry.rows}\n`)),
      ),
    );
    const problems: string[] = [];
    for (const [index, entry] of cases.entries()) {
      const text = findingText(results[index] ?? []);
      const ok =
        text.includes('zone-alpha/rooms.yaml') &&
        text.includes(entry.expected) &&
        /\bshape\b/u.test(text);
      if (!ok)
        problems.push(`${entry.label}: expected '${entry.expected}':\n${text}`);
    }
    expect(problems).toEqual([]);
  });

  it('UK-05: unlockKeys null is a null-walk finding, never an absent value', async () => {
    const findings = await findingsOf(roomsCard('    unlockKeys: null\n'));

    expect(findingText(findings)).toContain(
      "Optional field 'unlockKeys' must be omitted, not set to null",
    );
  });
});
