// UL-01, UL-02, UL-08, UL-09, UL-10: the item-card lock fields and the
// content-ids gate decisions for the unified-locking slice (unified-locking
// §2.2/§2.3/§3/§4; content-toolchain.md §2/§4; areas.md §7). Cards are
// in-memory synthetic strings; no card under docs/content is read and nothing
// is written.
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
} from '../fixtures/contentToolchain';

const TARGET_ID = 'item-target';
const CHILD_ID = 'item-child';
const KEY_ID = 'item-key';
const ROOM_ID = 'room-alpha';

function roomsCard(targetExtra = '', hasChild = false): CardSet {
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
${targetExtra}
  - id: ${KEY_ID}
    name: Synthetic key
    aliases: [key]
    portable: true
    description: A synthetic key.
    initialRoom: ${ROOM_ID}
${
  hasChild
    ? `  - id: ${CHILD_ID}
    name: Synthetic child
    aliases: [child]
    portable: true
    description: A synthetic child.
    initialRoom: ${TARGET_ID}
`
    : ''
}
`,
      },
    ],
  };
}

async function findingsOf(cards: CardSet): Promise<readonly Finding[]> {
  const { parseCardSet } = await loadSchema();
  return parseCardSet(cards).findings;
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

describe('unified-locking card fields and gates (UL-01, UL-02, UL-08..UL-10)', () => {
  it('UL-01: fixture accepts door or container and an absent fixture stays absent', async () => {
    for (const value of ['door', 'container'] as const) {
      const findings = await findingsOf(roomsCard(`    fixture: ${value}`));
      expect(findings, `fixture: ${value} is a legal fixture`).toEqual([]);
    }
    const invalid = await findingsOf(roomsCard('    fixture: hatch'));
    expect(findingText(invalid)).toContain('fixture');

    const parsed = await (async () => {
      const { parseCardSet } = await loadSchema();
      const result = parseCardSet(roomsCard());
      expect(result.findings).toEqual([]);
      return parsedSet(
        ...Object.entries(result.parsed).map(([path, data]) =>
          parsedCard(path, data),
        ),
      );
    })();
    const { bundleOf } = await loadAdapt();
    const item = bundleOf(parsed).items.getById(TARGET_ID);
    expect(
      'fixture' in (item ?? {}),
      'an absent optional fixture must not be materialised',
    ).toBe(false);
  });

  it('UL-02: lockable and locked accept booleans and reject other types', async () => {
    for (const extra of ['    lockable: false', '    locked: false']) {
      const findings = await findingsOf(roomsCard(extra));
      expect(findings, `${extra.trim()} is legal`).toEqual([]);
    }
    const badLockable = await findingsOf(roomsCard('    lockable: yes'));
    expect(findingText(badLockable)).toContain('lockable');
    const badLocked = await findingsOf(roomsCard('    locked: 1'));
    expect(findingText(badLocked)).toContain('locked');
  });

  it('UL-08: a lock field on a non-item entry is a content finding', async () => {
    const { validateCards } = await loadValidation();
    const findings = validateCards(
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
              locked: true,
            },
          ],
          items: [],
        }),
      ),
    );

    expect(findings, 'one finding for the stray lock field').toHaveLength(1);
    expect(findings[0]?.gate).toBe('content-ids');
    expect(findingText(findings)).toContain('locked');
    expect(findingText(findings)).toContain(ROOM_ID);
  });

  it('UL-09: a non-portable item owning contents with no fixture is a finding; a door-named empty item passes', async () => {
    const owning = await gateFindingsOf(roomsCard('', true));
    expect(owning, 'the contents owner needs an explicit fixture').toHaveLength(
      1,
    );
    expect(owning[0]?.gate).toBe('content-ids');
    expect(findingText(owning)).toContain(TARGET_ID);

    const namedOnly = await gateFindingsOf(
      (() => {
        const cards = roomsCard();
        const file = cards.files[0];
        if (file === undefined) throw new Error('fixture card is missing');
        return {
          files: [
            {
              path: file.path,
              text: file.text
                .replace('name: Synthetic target', 'name: Synthetic door')
                .replace('aliases: [target]', 'aliases: [door]'),
            },
          ],
        };
      })(),
    );
    expect(
      namedOnly,
      'a door-named item that owns nothing and declares no lock field is not a fixture finding',
    ).toEqual([]);
  });

  it('UL-10: lockable, locked or unlockedBy without fixture is a content-ids finding', async () => {
    for (const field of [
      '    lockable: true',
      '    locked: true',
      `    unlockedBy: [${KEY_ID}]`,
    ]) {
      const findings = await gateFindingsOf(roomsCard(field));
      expect(findings, `${field.trim()} needs a fixture`).toHaveLength(1);
      expect(findings[0]?.gate).toBe('content-ids');
      expect(findingText(findings)).toMatch(/fixture/u);
    }
  });
});
