// TP-SCH-09, TP-VAL-01..25, TP-REP-04 and TP-GRA-08: authoring-time validation
// of content-authored put rows (`targetedPuts`). Cards are synthetic in-memory
// YAML built here; no YAML card under docs/content is read and nothing is
// written. Expected messages follow the design wording in
// docs/feature-plans/targeted-puts.md §2 and §4 Slice 3.
import { describe, expect, it } from 'vitest';
import {
  findingText,
  loadSchema,
  loadValidation,
  type CardFile,
  type Finding,
} from '../fixtures/contentToolchain';

const ROOMS_PATH = 'zone-alpha/rooms.yaml';
const ELSEWHERE_PATH = 'zone-alpha/elsewhere.yaml';
const TARGET_ID = 'item-target';
const PUT_ITEM_ID = 'item-a';
const OTHER_ITEM_ID = 'item-b';
const CROSS_ITEM_ID = 'item-elsewhere';
const CROSS_ROOM_ID = 'room-elsewhere';
const ROOM_ID = 'room-alpha';
const OTHER_ROOM_ID = 'room-beta';

const CARD_HEAD = (extraExits: string): string => `kind: area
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
      - { direction: east, to: ${OTHER_ROOM_ID} }${extraExits}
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
    targetedPuts:
`;

const CARD_TAIL = `  - id: ${PUT_ITEM_ID}
    name: Synthetic a
    aliases: [aa]
    portable: true
    description: A synthetic item.
    initialRoom: ${ROOM_ID}
  - id: ${OTHER_ITEM_ID}
    name: Synthetic b
    aliases: [bb]
    portable: true
    description: Another synthetic item.
    initialRoom: ${OTHER_ROOM_ID}
  - id: item-nonportable
    name: Fixed fixture
    aliases: [fixed]
    portable: false
    description: A fixed fixture.
    initialRoom: ${ROOM_ID}
`;

function roomsCard(rows: string, extraExits = ''): CardFile {
  return {
    path: ROOMS_PATH,
    text: `${CARD_HEAD(extraExits)}${CARD_ITEMS}${rows}\n${CARD_TAIL}`,
  };
}

// The row references an item and a room declared by a second card file. The
// extra exit makes that card's room reachable, so the set is otherwise clean.
function crossCardFiles(rows: string): readonly CardFile[] {
  return [
    roomsCard(rows, `\n      - { direction: south, to: ${CROSS_ROOM_ID} }`),
    {
      path: ELSEWHERE_PATH,
      text: `kind: area
areaId: zone-alpha
status: draft

rooms:
  - id: ${CROSS_ROOM_ID}
    title: Room Elsewhere
    description: A room declared in another card.
    exits: []
    score: 0

items:
  - id: ${CROSS_ITEM_ID}
    name: Elsewhere item
    aliases: [elsewhere]
    portable: true
    description: An item declared in another card.
    initialRoom: ${CROSS_ROOM_ID}
`,
    },
  ];
}

async function findingsFor(
  rows: string,
  files: readonly CardFile[] = [roomsCard(rows)],
): Promise<readonly Finding[]> {
  const { parseCardSet } = await loadSchema();
  const { validateCards } = await loadValidation();
  const parsed = parseCardSet({ files });
  expect(parsed.findings, 'the synthetic card must parse cleanly').toEqual([]);
  return validateCards({
    cards: Object.entries(parsed.parsed).map(([path, data]) => ({
      path,
      data,
    })),
  });
}

function onlyFinding(findings: readonly Finding[]): Finding {
  expect(findings, 'exactly one finding is expected').toHaveLength(1);
  const [finding] = findings;
  if (finding === undefined) throw new Error('unreachable after assertion');
  return finding;
}

function row(entries: string): string {
  return `      - { ${entries} }`;
}

describe('targeted-put row validation (targeted-puts plan §2, Slice 3)', () => {
  it('TP-SCH-09: an unsupported targetId row key is rejected by the validator', async () => {
    const findings = await findingsFor(
      row(`roomId: ${ROOM_ID}, targetId: ${PUT_ITEM_ID}`),
    );
    expect(onlyFinding(findings).message).toContain('targetId');
  });

  it('TP-SCH-09: an unsupported flags row key is rejected by the validator', async () => {
    const findings = await findingsFor(
      row(`roomId: ${ROOM_ID}, flags: [flag-produced]`),
    );
    expect(onlyFinding(findings).message).toContain('flags');
  });

  it('TP-SCH-09: an unsupported requires row key is rejected by the validator', async () => {
    // The engine lock flag keeps the flag-graph gate silent so the only
    // finding is the unsupported-key one.
    const findings = await findingsFor(
      row(`roomId: ${ROOM_ID}, requires: [door-unlocked:${PUT_ITEM_ID}]`),
    );
    expect(onlyFinding(findings).message).toContain('requires');
  });

  it('TP-VAL-01: an unknown itemId is a content-ids finding naming the reference', async () => {
    const findings = await findingsFor(
      row(`itemId: item-nope, roomId: ${ROOM_ID}`),
    );
    const finding = onlyFinding(findings);
    expect(finding.gate).toBe('content-ids');
    expect(finding.message).toContain('item-nope');
  });

  it('TP-VAL-02: an itemId declared in another card is legal', async () => {
    const findings = await findingsFor(
      row(`itemId: ${CROSS_ITEM_ID}, roomId: ${ROOM_ID}`),
      crossCardFiles(row(`itemId: ${CROSS_ITEM_ID}, roomId: ${ROOM_ID}`)),
    );
    expect(findings).toEqual([]);
  });

  it('TP-VAL-03: an unknown roomId is a content-ids finding naming the reference', async () => {
    const findings = await findingsFor(row('roomId: room-nope'));
    const finding = onlyFinding(findings);
    expect(finding.gate).toBe('content-ids');
    expect(finding.message).toContain('room-nope');
  });

  it('TP-VAL-04: a roomId declared in another card is legal', async () => {
    const findings = await findingsFor(
      row(`roomId: ${CROSS_ROOM_ID}`),
      crossCardFiles(row(`roomId: ${CROSS_ROOM_ID}`)),
    );
    expect(findings).toEqual([]);
  });

  it('TP-VAL-05: an effect kind outside the pinned union is a content-ids finding', async () => {
    const findings = await findingsFor(
      row(`roomId: ${ROOM_ID}, effects: [{ kind: teleport }]`),
    );
    const finding = onlyFinding(findings);
    expect(finding.gate).toBe('content-ids');
    expect(finding.message).toContain('teleport');
  });

  it('TP-VAL-06: a set-flag effect with no flag field is not shape-checked', async () => {
    const findings = await findingsFor(
      row(`roomId: ${ROOM_ID}, effects: [{ kind: set-flag }]`),
    );
    expect(findings).toEqual([]);
  });

  it('TP-VAL-07: two specific rows with the same itemId and roomId are one duplicate finding', async () => {
    const findings = await findingsFor(
      [
        row(`itemId: ${PUT_ITEM_ID}, roomId: ${ROOM_ID}`),
        row(`itemId: ${PUT_ITEM_ID}, roomId: ${ROOM_ID}`),
      ].join('\n'),
    );
    const finding = onlyFinding(findings);
    expect(finding.message).toMatch(/duplicate/iu);
    expect(finding.message).toContain(ROOM_ID);
  });

  it('TP-VAL-08: two wildcard rows on one target in the same room are one duplicate finding', async () => {
    const findings = await findingsFor(
      [row(`roomId: ${ROOM_ID}`), row(`roomId: ${ROOM_ID}`)].join('\n'),
    );
    const finding = onlyFinding(findings);
    expect(finding.message).toMatch(/duplicate/iu);
    expect(finding.message).toContain(ROOM_ID);
  });

  it('TP-VAL-09: a specific row and a wildcard row for the same target and room coexist', async () => {
    const findings = await findingsFor(
      [
        row(`itemId: ${PUT_ITEM_ID}, roomId: ${ROOM_ID}`),
        row(`roomId: ${ROOM_ID}`),
      ].join('\n'),
    );
    expect(findings).toEqual([]);
  });

  it('TP-VAL-10: the duplicate key includes the room, so different rooms coexist', async () => {
    const findings = await findingsFor(
      [
        row(`itemId: ${PUT_ITEM_ID}, roomId: ${ROOM_ID}`),
        row(`itemId: ${PUT_ITEM_ID}, roomId: ${OTHER_ROOM_ID}`),
      ].join('\n'),
    );
    expect(findings).toEqual([]);
  });

  it('TP-VAL-11: text plus speaksItemText is more than one reply source', async () => {
    const findings = await findingsFor(
      row(`roomId: ${ROOM_ID}, text: Hello., speaksItemText: true`),
    );
    expect(onlyFinding(findings).message).toMatch(/reply/iu);
  });

  it('TP-VAL-12: speaksItemText plus speaksTargetText is more than one reply source', async () => {
    const findings = await findingsFor(
      row(`roomId: ${ROOM_ID}, speaksItemText: true, speaksTargetText: true`),
    );
    expect(onlyFinding(findings).message).toMatch(/reply/iu);
  });

  it('TP-VAL-13: text plus a message effect is more than one reply source', async () => {
    const findings = await findingsFor(
      row(
        `roomId: ${ROOM_ID}, text: Hello., effects: [{ kind: message, text: Also hello. }]`,
      ),
    );
    expect(onlyFinding(findings).message).toMatch(/reply/iu);
  });

  it('TP-VAL-14: a grant-item reward that is not destructive is a finding', async () => {
    const findings = await findingsFor(
      row(
        `roomId: ${ROOM_ID}, effects: [{ kind: grant-item, itemId: ${OTHER_ITEM_ID} }]`,
      ),
    );
    expect(onlyFinding(findings).message).toMatch(/destructive/iu);
  });

  it('TP-VAL-15: a positive change-lives reward with destroysItem is destructive', async () => {
    const findings = await findingsFor(
      row(
        `roomId: ${ROOM_ID}, destroysItem: true, effects: [{ kind: change-lives, delta: 1 }]`,
      ),
    );
    expect(findings).toEqual([]);
  });

  it('TP-VAL-16: a destructive specific reward may not grant its own put item back', async () => {
    const findings = await findingsFor(
      row(
        `itemId: ${PUT_ITEM_ID}, roomId: ${ROOM_ID}, destroysItem: true, effects: [{ kind: grant-item, itemId: ${PUT_ITEM_ID} }]`,
      ),
    );
    expect(onlyFinding(findings).message).toContain(PUT_ITEM_ID);
  });

  it('TP-VAL-17: a wildcard reward row may not carry grant-item at all', async () => {
    const findings = await findingsFor(
      row(
        `roomId: ${ROOM_ID}, destroysItem: true, effects: [{ kind: grant-item, itemId: ${OTHER_ITEM_ID} }]`,
      ),
    );
    expect(onlyFinding(findings).message).toMatch(/grant-item/iu);
  });

  it('TP-VAL-18: a destructive specific reward granting a different item is legal', async () => {
    const findings = await findingsFor(
      row(
        `itemId: ${PUT_ITEM_ID}, roomId: ${ROOM_ID}, destroysItem: true, effects: [{ kind: grant-item, itemId: ${OTHER_ITEM_ID} }]`,
      ),
    );
    expect(findings).toEqual([]);
  });

  it('TP-VAL-19: a negative change-lives is not a positive reward', async () => {
    const findings = await findingsFor(
      row(`roomId: ${ROOM_ID}, effects: [{ kind: change-lives, delta: -1 }]`),
    );
    expect(findings).toEqual([]);
  });

  it('TP-VAL-20: a zero change-lives is not a positive reward', async () => {
    const findings = await findingsFor(
      row(`roomId: ${ROOM_ID}, effects: [{ kind: change-lives, delta: 0 }]`),
    );
    expect(findings).toEqual([]);
  });

  it('TP-VAL-21: an explicit remove-item of the put item is destructive', async () => {
    const findings = await findingsFor(
      row(
        `itemId: ${PUT_ITEM_ID}, roomId: ${ROOM_ID}, effects: [{ kind: remove-item, itemId: ${PUT_ITEM_ID} }, { kind: grant-item, itemId: ${OTHER_ITEM_ID} }]`,
      ),
    );
    expect(findings).toEqual([]);
  });

  it('TP-VAL-22: a transfer-item from the player to a room is destructive', async () => {
    const findings = await findingsFor(
      row(
        `itemId: ${PUT_ITEM_ID}, roomId: ${ROOM_ID}, effects: [{ kind: transfer-item, itemId: ${PUT_ITEM_ID}, fromOwnerId: player, toOwnerId: ${OTHER_ROOM_ID} }, { kind: grant-item, itemId: ${OTHER_ITEM_ID} }]`,
      ),
    );
    expect(findings).toEqual([]);
  });

  it('TP-VAL-23: a transfer-item from the player to the player is not destructive', async () => {
    const findings = await findingsFor(
      row(
        `itemId: ${PUT_ITEM_ID}, roomId: ${ROOM_ID}, effects: [{ kind: transfer-item, itemId: ${OTHER_ITEM_ID}, fromOwnerId: player, toOwnerId: player }, { kind: change-lives, delta: 1 }]`,
      ),
    );
    expect(onlyFinding(findings).message).toMatch(/destructive/iu);
  });

  it('TP-VAL-24: a transfer-item of the put item to the player is a restore finding', async () => {
    const findings = await findingsFor(
      row(
        `itemId: ${PUT_ITEM_ID}, roomId: ${ROOM_ID}, destroysItem: true, effects: [{ kind: transfer-item, itemId: ${PUT_ITEM_ID}, fromOwnerId: player, toOwnerId: player }, { kind: change-lives, delta: 1 }]`,
      ),
    );
    const finding = onlyFinding(findings);
    expect(finding.message).toContain(PUT_ITEM_ID);
    expect(finding.message).toMatch(/player/iu);
  });

  it('TP-VAL-25: an existing item is accepted even when non-portable or in another room', async () => {
    const findings = await findingsFor(
      row(`itemId: item-nonportable, roomId: ${OTHER_ROOM_ID}`),
    );
    expect(findings).toEqual([]);
  });

  it('TP-VAL-26: a reward transferring a third item away but leaving the put item with the player is a finding', async () => {
    const findings = await findingsFor(
      row(
        `itemId: ${PUT_ITEM_ID}, roomId: ${ROOM_ID}, effects: [{ kind: grant-item, itemId: ${OTHER_ITEM_ID} }, { kind: transfer-item, itemId: item-nonportable, fromOwnerId: player, toOwnerId: ${OTHER_ROOM_ID} }]`,
      ),
    );
    const finding = onlyFinding(findings);
    expect(finding.message).toMatch(/reward/iu);
    expect(finding.message).toMatch(/destructive|inventory/iu);
  });

  it('TP-REP-04: a positive change-lives row without destruction is a finding', async () => {
    const findings = await findingsFor(
      row(`roomId: ${ROOM_ID}, effects: [{ kind: change-lives, delta: 1 }]`),
    );
    expect(onlyFinding(findings).message).toMatch(/destructive/iu);
  });

  it('TP-GRA-08: a specific row naming its declaring item is rejected', async () => {
    const findings = await findingsFor(
      row(`itemId: ${TARGET_ID}, roomId: ${ROOM_ID}`),
    );
    expect(findingText(findings)).toContain(TARGET_ID);
  });
});
