// ROOM-SCENERY-04, RS-05, RS-06 and GAP-RS-01: card scenery takes part in the
// content-ids identity rule and in every declared-target set that already
// accepts an item or actor target (scoped-names-and-variants.md §6;
// content-toolchain.md §4; user decision 2026-12-08).
// In-memory card literals only: no authored YAML is read and nothing is written
// under src/.
import { describe, expect, it } from 'vitest';
import {
  ROOMS_PATH,
  findingText,
  loadValidation,
  parsedCard,
  parsedSet,
  type Finding,
  type ParsedCardSet,
} from '../fixtures/contentToolchain';

type Data = Record<string, unknown>;

const AREA_ID = '1-2-1-data-representation';
const ROOM_ID = 'room-binary-hall';
const OTHER_ROOM_ID = 'room-sort-bay';
const SCENERY_ID = 'scenery-brass-rail';
const ITEM_ID = 'item-register-cache';
const HINT_ID = 'hint-sort-types';

function room(overrides: Data = {}): Data {
  return {
    id: ROOM_ID,
    title: 'Binary Hall',
    description: 'A hall of type bins.',
    exits: [],
    entryEffects: [],
    score: 0,
    ...overrides,
  };
}

function secondRoom(overrides: Data = {}): Data {
  return room({
    id: OTHER_ROOM_ID,
    title: 'Sort Bay',
    description: 'A bay of sorting plates.',
    ...overrides,
  });
}

function scenery(overrides: Data = {}): Data {
  return {
    id: SCENERY_ID,
    aliases: ['brass rail'],
    description: 'A brass rail runs the hall.',
    ...overrides,
  };
}

function item(overrides: Data = {}): Data {
  return {
    id: ITEM_ID,
    name: 'register cache',
    aliases: ['cache'],
    portable: true,
    description: 'A small cache of registers.',
    initialRoom: ROOM_ID,
    ...overrides,
  };
}

function topic(): Data {
  return {
    id: 'data-types',
    title: 'Data types',
    specReference: '§1.2.1',
    codeLocation: 'src/content/authored/rooms.ts',
    status: 'covered',
    evidence: 'The binary hall teaches the five types.',
    roomIds: [ROOM_ID],
    maxScore: 2,
  };
}

function hint(overrides: Data = {}): Data {
  return {
    id: HINT_ID,
    targets: [SCENERY_ID],
    levels: [
      {
        level: 1,
        text: 'Look at the rail.',
        unlock: {
          kind: 'counter-at-least',
          key: `hints-shown:${HINT_ID}`,
          value: 1,
        },
      },
      {
        level: 2,
        text: 'The rail carries a label.',
        unlock: {
          kind: 'counter-at-least',
          key: 'failed-attempts:quiz-data-types',
          value: 1,
        },
      },
    ],
    cooldownTurns: 2,
    ...overrides,
  };
}

function roomsCard(rooms: readonly Data[], extra: Data = {}): Data {
  return { kind: 'area', areaId: AREA_ID, rooms, ...extra };
}

function cardsWith(...rooms: readonly Data[]): ParsedCardSet {
  return parsedSet(parsedCard(ROOMS_PATH, roomsCard(rooms)));
}

function oneCardWith(rooms: readonly Data[], extra: Data): ParsedCardSet {
  return parsedSet(parsedCard(ROOMS_PATH, roomsCard(rooms, extra)));
}

async function validate(cards: ParsedCardSet): Promise<readonly Finding[]> {
  const { validateCards } = await loadValidation();
  return validateCards(cards);
}

function hasContentIdFinding(
  findings: readonly Finding[],
  token: string,
  pattern: RegExp,
): boolean {
  return findings.some(
    (finding) =>
      finding.gate === 'content-ids' &&
      finding.message.includes(token) &&
      pattern.test(finding.message),
  );
}

function mentionsScenery(findings: readonly Finding[]): readonly Finding[] {
  return findings.filter((finding) => finding.message.includes(SCENERY_ID));
}

describe('ROOM-SCENERY-04: scenery IDs and aliases share the identity rule', () => {
  it('ROOM-SCENERY-04: a duplicate scenery ID across the card set is rejected', async () => {
    const cards = cardsWith(
      room({ scenery: [scenery()] }),
      secondRoom({ scenery: [scenery()] }),
    );

    const findings = await validate(cards);

    expect(
      hasContentIdFinding(findings, SCENERY_ID, /duplicate/iu),
      findingText(findings),
    ).toBe(true);
  });

  it('ROOM-SCENERY-04: an article-led scenery alias is rejected', async () => {
    const cards = cardsWith(
      room({ scenery: [scenery({ aliases: ['the brass rail'] })] }),
    );

    const findings = await validate(cards);

    expect(
      hasContentIdFinding(findings, 'brass rail', /article/iu),
      findingText(findings),
    ).toBe(true);
  });

  it('ROOM-SCENERY-04: a scenery alias equivalent to another local name in the same room is rejected', async () => {
    const cards = cardsWith(
      room({
        scenery: [
          scenery({ id: 'scenery-alpha-lens', aliases: ['lens'] }),
          scenery({ id: 'scenery-alpha-lenses', aliases: ['lenses'] }),
        ],
      }),
    );

    const findings = await validate(cards);

    expect(
      hasContentIdFinding(findings, 'lens', /equivalent/iu),
      findingText(findings),
    ).toBe(true);
  });

  it('ROOM-SCENERY-04: the same scenery alias in two rooms is accepted', async () => {
    const cards = cardsWith(
      room({
        scenery: [scenery({ id: 'scenery-alpha-stand', aliases: ['podium'] })],
      }),
      secondRoom({
        scenery: [scenery({ id: 'scenery-beta-stand', aliases: ['podium'] })],
      }),
    );

    const findings = await validate(cards);
    const aliasFindings = findings.filter(
      (finding) =>
        finding.gate === 'content-ids' && finding.message.includes('podium'),
    );

    expect(
      aliasFindings,
      'a room-scoped alias may repeat in another room',
    ).toEqual([]);
  });

  it('ROOM-SCENERY-04: a scenery ID without the scenery- prefix is rejected', async () => {
    const cards = cardsWith(room({ scenery: [scenery({ id: 'brass-rail' })] }));

    const findings = await validate(cards);

    expect(
      hasContentIdFinding(findings, 'brass-rail', /prefix/iu),
      findingText(findings),
    ).toBe(true);
  });
});

describe('RS-05: a scenery alias must be a non-blank name', () => {
  it.each([
    { label: 'empty', alias: '' },
    { label: 'whitespace-only', alias: ' '.repeat(3) },
  ])(
    'RS-05: a scenery alias that is $label is rejected as blank',
    async ({ alias }) => {
      const cards = cardsWith(
        room({ scenery: [scenery({ aliases: [alias] })] }),
      );

      const findings = await validate(cards);
      const blankFinding = findings.some(
        (finding) =>
          finding.gate === 'content-ids' &&
          /alias/iu.test(finding.message) &&
          /blank|empty/iu.test(finding.message),
      );

      expect(blankFinding, findingText(findings)).toBe(true);
    },
  );
});

describe('RS-06: declared scenery is a legal reference target', () => {
  it('RS-06: a targetedUses targetId naming declared scenery is accepted', async () => {
    const cards = oneCardWith([room({ scenery: [scenery()] })], {
      items: [
        item({
          targetedUses: [
            { targetId: SCENERY_ID, roomId: ROOM_ID, effects: [] },
          ],
        }),
      ],
    });

    const findings = await validate(cards);

    expect(
      mentionsScenery(findings),
      'declared scenery must be accepted where an item target is',
    ).toEqual([]);
  });

  it('RS-06: an undeclared scenery-shaped targetId is still rejected', async () => {
    const cards = oneCardWith([room({ scenery: [scenery()] })], {
      items: [
        item({
          targetedUses: [
            { targetId: 'scenery-absent', roomId: ROOM_ID, effects: [] },
          ],
        }),
      ],
    });

    const findings = await validate(cards);

    expect(
      hasContentIdFinding(findings, 'scenery-absent', /target/iu),
      findingText(findings),
    ).toBe(true);
  });
});

describe('GAP-RS-01: every item-or-actor target set accepts declared scenery', () => {
  it('GAP-RS-01: a hint target naming declared scenery is accepted', async () => {
    const cards = oneCardWith([room({ scenery: [scenery()] })], {
      hintSequences: [hint()],
      topics: [topic()],
    });

    const findings = await validate(cards);

    expect(
      mentionsScenery(findings),
      'declared scenery must be accepted as a hint target',
    ).toEqual([]);
  });

  it('GAP-RS-01: an undeclared scenery-shaped hint target is still rejected', async () => {
    const cards = oneCardWith([room({ scenery: [scenery()] })], {
      hintSequences: [hint({ targets: ['scenery-absent'] })],
      topics: [topic()],
    });

    const findings = await validate(cards);

    expect(
      hasContentIdFinding(findings, 'scenery-absent', /hint target/iu),
      findingText(findings),
    ).toBe(true);
  });

  it('GAP-RS-01: a targetedPuts row declared on scenery is checked as a declaring target', async () => {
    const cards = cardsWith(
      room({
        scenery: [
          scenery({
            targetedPuts: [{ itemId: 'item-absent', roomId: ROOM_ID }],
          }),
        ],
      }),
    );

    const findings = await validate(cards);

    expect(
      hasContentIdFinding(findings, 'item-absent', /item/iu),
      findingText(findings),
    ).toBe(true);
  });

  it('GAP-RS-01: a targetedPuts row declared on scenery with declared item and room is accepted', async () => {
    const cards = oneCardWith(
      [
        room({
          scenery: [
            scenery({
              targetedPuts: [{ itemId: ITEM_ID, roomId: ROOM_ID }],
            }),
          ],
        }),
      ],
      { items: [item()] },
    );

    const findings = await validate(cards);

    expect(
      mentionsScenery(findings),
      'scenery is a legal declaring target for a targetedPuts row',
    ).toEqual([]);
  });
});
