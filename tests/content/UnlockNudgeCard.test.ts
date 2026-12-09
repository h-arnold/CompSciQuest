// UN-11..UN-13, UN-15: the `unlockNudge` item-card field, its shape, the
// content-ids gate decisions and its adaptation into the canonical bundle
// (application-and-ui.md §3.2; content-toolchain.md §2/§4/§5; areas.md §7).
// Every card is an in-memory synthetic string: no YAML card under docs/content
// is read and no file is written.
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
const KEY_ID = 'item-key';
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
  - id: ${KEY_ID}
    name: Synthetic key
    aliases: [key]
    portable: true
    description: A synthetic key.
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

async function gateFindingsOf(cards: CardSet): Promise<readonly Finding[]> {
  const { parseCardSet } = await loadSchema();
  const { validateCards } = await loadValidation();
  const parsed = parseCardSet(cards);
  expect(
    parsed.findings,
    'the synthetic card must parse cleanly before the gates run',
  ).toEqual([]);
  return validateCards({
    cards: Object.entries(parsed.parsed).map(([path, data]) => ({
      path,
      data,
    })),
  });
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

// Reads the field through the runtime item without forcing ItemDefinition; the
// declared optional type is exercised by the runtime nudge tests (UN-01) and by
// the adapter copy asserted below.
function nudgeOf(entry: unknown): unknown {
  const record =
    typeof entry === 'object' && entry !== null
      ? (entry as Record<string, unknown>)
      : undefined;
  return record?.['unlockNudge'];
}

describe('unlockNudge card field (UN-11..UN-13, UN-15)', () => {
  it('UN-11: unlockNudge is a plain string; a variant block or non-string fails the shape', async () => {
    const plain = await findingsOf(
      roomsCard('    unlockNudge: The lock answers to the practice key.'),
    );
    expect(plain, 'a plain string is a legal item field').toEqual([]);

    const variantBlock = `    unlockNudge:
      default: The lock answers.
      variants:
        - when: { kind: flag-set, flag: ward-marked }
          text: The marked lock answers.`;
    for (const bad of [
      variantBlock,
      '    unlockNudge: 3',
      '    unlockNudge: [The lock answers.]',
    ]) {
      const findings = await findingsOf(roomsCard(bad));
      expect(
        findings.length,
        'a variant block or non-string must be rejected',
      ).toBeGreaterThan(0);
      expect(findingText(findings)).toContain('unlockNudge');
    }
  });

  it('UN-12: a blank or whitespace-only unlockNudge is a content-ids finding', async () => {
    const { parseCardSet } = await loadSchema();
    const { validateCards } = await loadValidation();

    for (const blank of ['""', '"   "']) {
      const parsed = parseCardSet(
        roomsCard(`    fixture: container
    unlockedBy: [${KEY_ID}]
    unlockNudge: ${blank}`),
      );
      expect(
        parsed.findings,
        'the schema must leave blankness to the gate, or the gate is unreachable',
      ).toEqual([]);
      const findings = validateCards({
        cards: Object.entries(parsed.parsed).map(([path, data]) =>
          parsedCard(path, data),
        ),
      });
      expect(findings, `blank value ${blank}`).toHaveLength(1);
      expect(findings[0]?.gate).toBe('content-ids');
      expect(findingText(findings)).toContain('unlockNudge');
      expect(findingText(findings)).toContain(TARGET_ID);
    }
  });

  it('UN-13: bundleOf copies unlockNudge verbatim and omits it when absent', async () => {
    const authored = 'The `practice key` turns it.';
    const { bundleOf } = await loadAdapt();

    const parsed = await parsedCardsOf(
      roomsCard(`    unlockNudge: "${authored}"`),
    );
    const item = bundleOf(parsed).items.getById(TARGET_ID);
    expect(item, 'the target item must be adapted').toBeDefined();
    expect(nudgeOf(item)).toBe(authored);

    const plain = await parsedCardsOf(roomsCard());
    const without = bundleOf(plain).items.getById(TARGET_ID);
    expect(without, 'the ordinary item must be adapted').toBeDefined();
    expect(
      'unlockNudge' in (without ?? {}),
      'an absent optional field must not be materialised',
    ).toBe(false);
    expect(nudgeOf(without)).toBeUndefined();
  });

  it('UN-15: unlockNudge is only valid on an item declaring unlockedBy', async () => {
    const scoped = await gateFindingsOf(
      roomsCard(`    fixture: container
    unlockedBy: [${KEY_ID}]
    unlockNudge: The practice key turns it.`),
    );
    expect(scoped, 'a nudge on an item with unlockedBy is legal').toEqual([]);

    const unscoped = await gateFindingsOf(
      roomsCard(`    fixture: container
    unlockNudge: The practice key turns it.`),
    );
    expect(unscoped).toHaveLength(1);
    expect(unscoped[0]?.gate).toBe('content-ids');
    expect(findingText(unscoped)).toContain('unlockNudge');
    expect(findingText(unscoped)).toContain(TARGET_ID);

    const { validateCards } = await loadValidation();
    const nonItem = validateCards(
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
              unlockNudge: 'The practice key turns it.',
            },
          ],
          items: [],
        }),
      ),
    );
    expect(nonItem, 'a nudge on a non-item entry is rejected').toHaveLength(1);
    expect(nonItem[0]?.gate).toBe('content-ids');
    expect(findingText(nonItem)).toContain('unlockNudge');
    expect(findingText(nonItem)).toContain(ROOM_ID);
  });
});
