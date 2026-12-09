// UK-06..UK-11: authoring-time validation of `unlockKeys` rows. Cards are
// synthetic in-memory YAML built here; no YAML card under docs/content is read
// and nothing is written. Expected findings follow the `content-ids` clause in
// content-toolchain.md §4 and application-and-ui.md §5.2.
import { describe, expect, it } from 'vitest';
import {
  findingText,
  loadSchema,
  loadValidation,
  parsedCard,
  parsedSet,
  type CardFile,
  type Finding,
} from '../fixtures/contentToolchain';

const ROOMS_PATH = 'zone-alpha/rooms.yaml';
const TARGET_ID = 'item-target';
const KEY_A_ID = 'item-a';
const KEY_B_ID = 'item-b';
const ROOM_ID = 'room-alpha';
const OTHER_ROOM_ID = 'room-beta';

const CARD_HEAD = `kind: area
areaId: zone-alpha
status: draft
topicIds: [topic-alpha]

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
    exits:
      - { direction: east, to: ${OTHER_ROOM_ID} }
    score: 0
  - id: ${OTHER_ROOM_ID}
    title: Room Beta
    description: Another synthetic room.
    exits:
      - { direction: west, to: ${ROOM_ID} }
    score: 0
`;

const CARD_ITEMS = `
items:
  - id: ${TARGET_ID}
    name: Synthetic target
    aliases: [target]
    portable: false
    description: A synthetic target.
    initialRoom: ${ROOM_ID}
    unlockKeys:
`;

const CARD_TAIL = `  - id: ${KEY_A_ID}
    name: Synthetic a
    aliases: [aa]
    portable: true
    description: A synthetic item.
    initialRoom: ${ROOM_ID}
  - id: ${KEY_B_ID}
    name: Synthetic b
    aliases: [bb]
    portable: true
    description: Another synthetic item.
    initialRoom: ${OTHER_ROOM_ID}
`;

function roomsCard(rows: string): CardFile {
  return {
    path: ROOMS_PATH,
    text: `${CARD_HEAD}${CARD_ITEMS}${rows}\n${CARD_TAIL}`,
  };
}

async function findingsFor(rows: string): Promise<readonly Finding[]> {
  const { parseCardSet } = await loadSchema();
  const { validateCards } = await loadValidation();
  const parsed = parseCardSet({ files: [roomsCard(rows)] });
  expect(parsed.findings, 'the synthetic card must parse cleanly').toEqual([]);
  return validateCards({
    cards: Object.entries(parsed.parsed).map(([path, data]) => ({
      path,
      data,
    })),
  });
}

// The empty itemId is rejected by the schema (UK-04), so the gate's defensive
// branch is exercised by handing validateCards a parsed card directly, exactly
// the seam it owns.
async function emptyIdFindings(): Promise<readonly Finding[]> {
  const { validateCards } = await loadValidation();
  return validateCards(
    parsedSet(
      parsedCard(ROOMS_PATH, {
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
            unlockKeys: [{ itemId: '' }],
          },
          {
            id: KEY_A_ID,
            name: 'Synthetic a',
            aliases: ['aa'],
            portable: true,
            description: 'A synthetic item.',
            initialRoom: ROOM_ID,
          },
        ],
      }),
    ),
  );
}

function row(entries: string): string {
  return `      - { ${entries} }`;
}

describe('unlockKeys row validation (UK-06..UK-11, content-toolchain.md §4)', () => {
  it('UK-06: a dangling itemId and an empty itemId are content-ids findings, a declared control is not', async () => {
    const dangling = await findingsFor(
      [row('itemId: item-nope'), row(`itemId: ${KEY_A_ID}`)].join('\n'),
    );
    expect(dangling, 'one finding for the dangling row only').toHaveLength(1);
    expect(dangling[0]?.gate).toBe('content-ids');
    expect(dangling[0]?.message).toContain('item-nope');

    const empty = await emptyIdFindings();
    expect(empty, 'one finding for the empty itemId').toHaveLength(1);
    expect(empty[0]?.gate).toBe('content-ids');
  });

  it('UK-07: a row naming its declaring item is one content-ids finding, a sibling key is clean', async () => {
    const findings = await findingsFor(
      [row(`itemId: ${TARGET_ID}`), row(`itemId: ${KEY_A_ID}`)].join('\n'),
    );

    expect(findings, 'only the self-reference is rejected').toHaveLength(1);
    expect(findings[0]?.gate).toBe('content-ids');
    expect(findings[0]?.message).toContain(TARGET_ID);
  });

  it('UK-08: duplicate rows for one itemId are one finding, distinct itemIds are clean', async () => {
    const duplicate = await findingsFor(
      [row(`itemId: ${KEY_A_ID}`), row(`itemId: ${KEY_A_ID}`)].join('\n'),
    );
    expect(
      duplicate,
      'the duplicate pair is reported once, not once per row',
    ).toHaveLength(1);
    expect(duplicate[0]?.gate).toBe('content-ids');

    const distinct = await findingsFor(
      [row(`itemId: ${KEY_A_ID}`), row(`itemId: ${KEY_B_ID}`)].join('\n'),
    );
    expect(distinct, 'two distinct keys are a legal declaration').toEqual([]);
  });

  it('UK-09: an effect kind outside the pinned union is a content-ids finding, set-flag is clean', async () => {
    const findings = await findingsFor(
      [
        row(`itemId: ${KEY_A_ID}, effects: [{ kind: teleport }]`),
        row(
          `itemId: ${KEY_B_ID}, effects: [{ kind: set-flag, flag: unlock-control-flag, value: true }]`,
        ),
      ].join('\n'),
    );

    expect(findings, 'only the out-of-union kind is rejected').toHaveLength(1);
    expect(findings[0]?.gate).toBe('content-ids');
    expect(findings[0]?.message).toContain('teleport');
  });

  it('UK-10: text plus a message effect is one finding, each single source is clean', async () => {
    const twoSources = await findingsFor(
      row(
        `itemId: ${KEY_A_ID}, text: Hello., effects: [{ kind: message, text: Also hello. }]`,
      ),
    );
    expect(twoSources, 'one reply source too many').toHaveLength(1);
    expect(twoSources[0]?.gate).toBe('content-ids');

    const textOnly = await findingsFor(
      row(`itemId: ${KEY_A_ID}, text: Hello.`),
    );
    expect(textOnly, 'a text-only row is clean').toEqual([]);

    const messageOnly = await findingsFor(
      row(`itemId: ${KEY_A_ID}, effects: [{ kind: message, text: Hello. }]`),
    );
    expect(messageOnly, 'a message-only row is clean').toEqual([]);
  });

  it('UK-11: a legal declaration raises no unlockKeys finding', async () => {
    const findings = await findingsFor(
      [
        row(`itemId: ${KEY_A_ID}, text: The lock turns.`),
        row(
          `itemId: ${KEY_B_ID}, effects: [{ kind: set-flag, flag: unlock-legal-flag, value: true }]`,
        ),
      ].join('\n'),
    );

    expect(findingText(findings)).not.toMatch(/unlockKeys/iu);
    expect(findings).toEqual([]);
  });
});
