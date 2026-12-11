// CT-VAL-01…04, 08…12, 50: schema, adapter and generation surfaces for
// conditional text (conditional-text.md §Content pipeline; content-toolchain
// .md §2, §4, §5). Cards are in-memory literals; no card under docs/content
// is read and nothing is written.
import { describe, expect, it } from 'vitest';
import { bundleOf } from '../../tools/content/adapt.ts';
import {
  ROOMS_PATH,
  cardText,
  conformingCardSet,
  findingText,
  generatedFile,
  loadGenerator,
  loadSchema,
  loadValidation,
  parsedCard,
  parsedSet,
  withCard,
  type CardFile,
  type ValidateResult,
} from '../fixtures/contentToolchain';
import { importModule } from '../fixtures/persistence';
import {
  VARIANT_NPCS_PATH,
  block,
  flagSet,
  gateFindings,
  mentions,
  variant,
  variantRoomCards,
  type Data,
} from '../fixtures/variantText';

const CARD_PATH = 'zone-alpha/rooms.yaml';

function blockLines(indent: string, defaultText = 'Base text.'): string {
  return [
    `${indent}default: ${defaultText}`,
    `${indent}variants:`,
    `${indent}  - when: { kind: flag-set, flag: flag-alpha }`,
    `${indent}    text: Variant text.`,
  ].join('\n');
}

// One npc card whose single conversation topic carries the given YAML
// `responses:` lines, so a shape finding can be attributed to the topic.
function topicCard(responses: string): string {
  return [
    'kind: npc',
    'areaId: zone-alpha',
    'status: draft',
    '',
    'conversationTopics:',
    '  - id: topic-schema-alpha',
    '    actorId: npc-alpha',
    '    match: { kind: askTell, objectIds: [] }',
    '    responses:',
    responses,
    '    strategy: { kind: once }',
    '    prompt: (Ask about alpha.)',
    '',
  ].join('\n');
}

function cardFile(roomDescription: string, itemLines: string): CardFile {
  return {
    path: CARD_PATH,
    text: [
      'kind: area',
      'areaId: zone-alpha',
      'status: draft',
      '',
      'rooms:',
      '  - id: room-alpha',
      '    title: Room Alpha',
      roomDescription,
      '    exits: []',
      '    score: 0',
      '',
      'items:',
      '  - id: item-alpha',
      '    name: Alpha item',
      '    aliases: [alpha]',
      '    portable: true',
      itemLines,
      '    initialRoom: room-alpha',
      '',
    ].join('\n'),
  };
}

function conformingWithRefusal(lines: string) {
  const anchor = '    initialRoom: room-binary-hall';
  const cards = conformingCardSet();
  const base = cardText(cards, ROOMS_PATH);
  expect(base).toContain(anchor);
  return withCard(
    cards,
    ROOMS_PATH,
    base.replace(anchor, () => `${anchor}\n${lines}`),
  );
}

function conformingWithRoomDescription(lines: string) {
  const anchor = '    description: >-\n      A hall of five type bins.';
  const cards = conformingCardSet();
  const base = cardText(cards, ROOMS_PATH);
  expect(base).toContain(anchor);
  return withCard(
    cards,
    ROOMS_PATH,
    base.replace(anchor, () => lines),
  );
}

function expectSingleShapeFinding(result: ValidateResult, entry: string): void {
  expect(
    result.findings,
    'the array-element null defect must report exactly once in total from the schema',
  ).toHaveLength(1);
  const [finding] = result.findings;
  expect(finding?.gate).toBe('shape');
  expect(finding?.entry).toBe(entry);
  expect(result.exitCode).not.toBe(0);
}

const PLAIN_ITEM_LINES = [
  '    description: Alpha item text.',
  '    refusalText: The alpha item refuses.',
  '    unlockText: The alpha item unlocks.',
  '    useText:',
  '      success: Alpha use succeeds.',
  '      blocked: Alpha use is blocked.',
  '    interactionText:',
  '      success: Alpha interaction succeeds.',
  '      blocked: Alpha interaction is blocked.',
].join('\n');

const BLOCK_ITEM_LINES = [
  '    description:',
  blockLines(' '.repeat(6), 'Alpha base.'),
  '    refusalText:',
  blockLines(' '.repeat(6), 'Alpha refusal base.'),
  '    unlockText:',
  blockLines(' '.repeat(6), 'Alpha unlock base.'),
  '    useText:',
  '      success:',
  blockLines(' '.repeat(8), 'Alpha use base.'),
  '      blocked:',
  blockLines(' '.repeat(8), 'Alpha blocked base.'),
  '    interactionText:',
  '      success:',
  blockLines(' '.repeat(8), 'Alpha interaction base.'),
  '      blocked:',
  blockLines(' '.repeat(8), 'Alpha interaction blocked base.'),
].join('\n');

async function loadVariantAdapt(): Promise<{
  readonly variantTextOf: (value: unknown) => unknown;
  readonly useTextOf: (value: unknown) => unknown;
}> {
  let module: Record<string, unknown> = {};
  try {
    module = await importModule('../../tools/content/adapt');
  } catch {
    // The export assertions below name the missing contract.
  }
  expect(
    module['variantTextOf'],
    'variantTextOf must be exported from tools/content/adapt.ts (conditional-text.md §Content pipeline)',
  ).toBeTypeOf('function');
  expect(
    module['useTextOf'],
    'useTextOf must be exported from tools/content/adapt.ts (conditional-text.md §Content pipeline)',
  ).toBeTypeOf('function');
  return {
    variantTextOf: module['variantTextOf'] as (value: unknown) => unknown,
    useTextOf: module['useTextOf'] as (value: unknown) => unknown,
  };
}

describe('variant text schema (conditional-text.md §Content pipeline)', () => {
  it('CT-VAL-01: plain strings in every covered field parse with no shape finding', async () => {
    const { parseCardSet } = await loadSchema();
    const result = parseCardSet({
      files: [cardFile('    description: Base room text.', PLAIN_ITEM_LINES)],
    });
    expect(result.findings).toEqual([]);
  });

  it('CT-VAL-02: blocks in every covered field are accepted at parse', async () => {
    const { parseCardSet } = await loadSchema();
    const roomBlock = `    description:\n${blockLines(' '.repeat(6), 'Base room.')}`;
    const accepted = parseCardSet({
      files: [cardFile(roomBlock, BLOCK_ITEM_LINES)],
    });
    expect(
      accepted.findings,
      'a strict block with a string default and non-empty variants must parse in every covered field',
    ).toEqual([]);

    const emptyVariants = parseCardSet({
      files: [
        cardFile(
          '    description:\n      default: Base room.\n      variants: []',
          PLAIN_ITEM_LINES,
        ),
      ],
    });
    expect(
      gateFindings(emptyVariants.findings, 'shape').length,
      'an empty variants array is a shape finding (schema owns the non-empty rule)',
    ).toBeGreaterThan(0);
  });

  it('CT-VAL-03: a variant carrying an extra effects key is one shape finding', async () => {
    const { parseCardSet } = await loadSchema();
    const roomBlock = [
      '    description:',
      '      default: Base room.',
      '      variants:',
      '        - when: { kind: flag-set, flag: flag-alpha }',
      '          text: Variant text.',
      '          effects: [{ kind: set-flag, flag: flag-alpha, value: true }]',
    ].join('\n');
    const result = parseCardSet({
      files: [cardFile(roomBlock, PLAIN_ITEM_LINES)],
    });
    const withEffects = mentions(
      gateFindings(result.findings, 'shape'),
      'effects',
    );
    expect(withEffects).toHaveLength(1);
  });

  it('CT-VAL-04: a blank plain string present in a covered field is a shape finding; an absent optional description stays valid', async () => {
    const { parseCardSet } = await loadSchema();

    const blankRoom = parseCardSet({
      files: [cardFile('    description: "   "', PLAIN_ITEM_LINES)],
    });
    expect(
      mentions(gateFindings(blankRoom.findings, 'shape'), 'description').length,
      'a present blank plain description is an authoring shape finding',
    ).toBeGreaterThan(0);

    const absentItemDescription = parseCardSet({
      files: [
        cardFile(
          '    description: Base room text.',
          PLAIN_ITEM_LINES.replace('    description: Alpha item text.\n', ''),
        ),
      ],
    });
    expect(absentItemDescription.findings).toEqual([]);
  });

  it('CT-VAL-50: a conversation topic response shape finding names the topic entry', async () => {
    const { parseCardSet } = await loadSchema();

    const valid = parseCardSet({
      files: [
        {
          path: VARIANT_NPCS_PATH,
          text: topicCard('      - A plain response.'),
        },
      ],
    });
    expect(
      valid.findings,
      'a plain string response is a valid response entry',
    ).toEqual([]);

    const invalid = parseCardSet({
      files: [{ path: VARIANT_NPCS_PATH, text: topicCard('      - 42') }],
    });
    const shape = gateFindings(invalid.findings, 'shape');
    expect(shape).toHaveLength(1);
    expect(
      shape[0]?.entry,
      'the response shape finding is attributed to the topic, not the card kind',
    ).toBe('topic-schema-alpha');
  });

  it('CT-VAL-08: missing success in useText or interactionText is a shape finding; absent blocked stays valid', async () => {
    const { parseCardSet } = await loadSchema();
    const missingSuccess = [
      '    description: Alpha item text.',
      '    useText:',
      '      blocked: Alpha use is blocked.',
    ].join('\n');
    const missing = parseCardSet({
      files: [cardFile('    description: Base room text.', missingSuccess)],
    });
    expect(
      mentions(gateFindings(missing.findings, 'shape'), 'success').length,
      'success stays required in both text objects',
    ).toBeGreaterThan(0);

    const noBlocked = [
      '    description: Alpha item text.',
      '    useText:',
      '      success:',
      blockLines(' '.repeat(8), 'Alpha use base.'),
      '    interactionText:',
      '      success: Alpha interaction succeeds.',
    ].join('\n');
    const accepted = parseCardSet({
      files: [cardFile('    description: Base room text.', noBlocked)],
    });
    expect(
      gateFindings(accepted.findings, 'shape'),
      'absent blocked stays valid in both objects',
    ).toEqual([]);
  });

  it('CT-VAL-09: refusalText has exactly one shape owner; a well-formed block is valid and blank or non-string values report once', async () => {
    const { validateCommand } = await loadValidation();

    const blockRefusal = [
      '    refusalText:',
      '      default: The cache stays shut.',
      '      variants:',
      '        - when: { kind: flag-set, flag: bins-labelled }',
      '          text: The cache stays shut fast.',
    ].join('\n');
    const accepted = validateCommand(conformingWithRefusal(blockRefusal));
    expect(
      findingText(accepted.findings),
      'a well-formed refusalText block must not be reported by the retired string-only owner',
    ).not.toContain('refusalText must be a string');

    for (const lines of ['    refusalText: ""', '    refusalText: 42']) {
      const result = validateCommand(conformingWithRefusal(lines));
      const forItem = result.findings.filter(
        (finding) => finding.entry === 'item-register-cache',
      );
      expect(
        forItem,
        `blank or non-string refusalText must report exactly once (${lines})`,
      ).toHaveLength(1);
      expect(forItem[0]?.gate).toBe('shape');
      expect(result.findings).toHaveLength(1);
    }
  });

  it('CT-VAL-09 singleness (review major): a null nested inside a refusalText block reports exactly once from nullFindings', async () => {
    const { validateCommand } = await loadValidation();

    // Plain-null control: one shape finding, reported by nullFindings
    // (gate `shape` via SHAPE_GATE in tools/content/schema.ts).
    const plainNull = validateCommand(
      conformingWithRefusal('    refusalText: null'),
    );
    expect(plainNull.findings).toHaveLength(1);
    expect(plainNull.findings[0]?.gate).toBe('shape');
    expect(plainNull.findings[0]?.entry).toBe('item-register-cache');

    const nestedNull = [
      '    refusalText:',
      '      default: null',
      '      variants:',
      '        - when: { kind: flag-set, flag: bins-labelled }',
      '          text: The cache stays shut fast.',
    ].join('\n');
    const result = validateCommand(conformingWithRefusal(nestedNull));
    expect(
      result.findings,
      'a null nested inside a block must report exactly once in total, with no second shape copy from the schema union',
    ).toHaveLength(1);
    const [finding] = result.findings;
    expect(finding?.gate).toBe('shape');
    expect(finding?.entry).toBe('item-register-cache');
    expect(finding?.message).toMatch(/default/u);
    expect(finding?.message).toMatch(/omit|null/iu);
    expect(result.exitCode).not.toBe(0);
  });

  // Review round 2: bare array-element nulls inside variant subtrees are
  // not reported by nullFindings() (it reports record-value nulls only),
  // so the schema finding must survive suppression and report exactly once.
  it.each([
    {
      name: 'variants [null] in a room block',
      entry: 'room-binary-hall',
      refusal: false,
      lines: [
        '    description:',
        '      default: A hall of five type bins.',
        '      variants: [null]',
      ].join('\n'),
    },
    {
      name: 'when [null] in a room variant',
      entry: 'room-binary-hall',
      refusal: false,
      lines: [
        '    description:',
        '      default: A hall of five type bins.',
        '      variants:',
        '        - when: [null]',
        '          text: A variant hall.',
      ].join('\n'),
    },
    {
      name: 'room description [null]',
      entry: 'room-binary-hall',
      refusal: false,
      lines: '    description: [null]',
    },
    {
      name: 'block default [null]',
      entry: 'room-binary-hall',
      refusal: false,
      lines: [
        '    description:',
        '      default: [null]',
        '      variants:',
        '        - when: { kind: flag-set, flag: bins-labelled }',
        '          text: A variant hall.',
      ].join('\n'),
    },
    {
      name: 'variant text [null]',
      entry: 'room-binary-hall',
      refusal: false,
      lines: [
        '    description:',
        '      default: A hall of five type bins.',
        '      variants:',
        '        - when: { kind: flag-set, flag: bins-labelled }',
        '          text: [null]',
      ].join('\n'),
    },
    {
      name: 'refusalText [null]',
      entry: 'item-register-cache',
      refusal: true,
      lines: '    refusalText: [null]',
    },
  ])(
    'CT-VAL-09 singleness round 2: $name reports exactly once from the schema',
    async ({ entry, lines, refusal }) => {
      const { validateCommand } = await loadValidation();
      const cards = refusal
        ? conformingWithRefusal(lines)
        : conformingWithRoomDescription(lines);
      const result = validateCommand(cards);
      expectSingleShapeFinding(result, entry);
    },
  );
});

describe('variant text adapter (conditional-text.md §Content pipeline)', () => {
  it('CT-VAL-10: variantTextOf and bundleOf preserve plain strings and well-formed blocks unchanged', async () => {
    const { variantTextOf } = await loadVariantAdapt();
    const roomBlockValue: Data = block([variant(flagSet())], 'Base room.');
    expect(variantTextOf('Plain text.')).toBe('Plain text.');
    expect(variantTextOf(roomBlockValue)).toEqual(roomBlockValue);

    const itemBlockValue: Data = block([variant(flagSet())], 'Item base.');
    const bundle = bundleOf(
      variantRoomCards({
        description: roomBlockValue,
        itemOverrides: {
          description: itemBlockValue,
          refusalText: itemBlockValue,
          unlockText: itemBlockValue,
        },
      }),
    );
    expect(bundle.rooms.getById('room-alpha')?.description).toEqual(
      roomBlockValue,
    );
    const item = bundle.items.getById('item-alpha');
    expect(item?.description).toEqual(itemBlockValue);
    expect(item?.refusalText).toEqual(itemBlockValue);
    expect(item?.unlockText).toEqual(itemBlockValue);
  });

  it('CT-VAL-11: variant-array blocks are preserved by the adapter and other malformed blocks fall back without crashing, leaving the schema finding as the report', async () => {
    const { variantTextOf } = await loadVariantAdapt();
    // UD adapt rule (2026-12-11): a variants-array record is preserved
    // even with a non-string default; no-array records fall back.
    const cases = [
      [{ default: 42, variants: [] }, true],
      [{ default: 'Base text.', variants: 'not-an-array' }, false],
    ] as const;
    for (const [malformed, preserved] of cases) {
      const adapted = variantTextOf(malformed);
      if (preserved) {
        expect(adapted).toEqual(malformed);
      } else {
        expect(adapted === '' || adapted === undefined).toBe(true);
      }

      const bundle = bundleOf(
        variantRoomCards({
          description: malformed,
          itemOverrides: { refusalText: malformed, unlockText: malformed },
        }),
      );
      const item = bundle.items.getById('item-alpha');
      const roomDescription = bundle.rooms.getById('room-alpha')?.description;
      if (preserved) {
        expect(roomDescription).toEqual(malformed);
        expect(item?.refusalText).toEqual(malformed);
        expect(item?.unlockText).toEqual(malformed);
      } else {
        expect(roomDescription).toBe('');
        expect(item).not.toHaveProperty('refusalText');
        expect(item).not.toHaveProperty('unlockText');
      }
    }
  });

  it('CT-VAL-12: useTextOf accepts variant values and omits the object when success is missing', async () => {
    const { useTextOf } = await loadVariantAdapt();
    const successBlock: Data = block([variant(flagSet())], 'Use base.');
    const blockedBlock: Data = block([variant(flagSet())], 'Blocked base.');
    expect(useTextOf({ success: successBlock, blocked: blockedBlock })).toEqual(
      { success: successBlock, blocked: blockedBlock },
    );
    expect(useTextOf({ blocked: 'Blocked text.' })).toBeUndefined();
    expect(useTextOf(undefined)).toBeUndefined();

    const bundle = bundleOf(
      variantRoomCards({
        itemOverrides: {
          useText: { success: successBlock, blocked: blockedBlock },
          interactionText: { blocked: 'Blocked only.' },
        },
      }),
    );
    const item = bundle.items.getById('item-alpha');
    expect(item?.useText).toEqual({
      success: successBlock,
      blocked: blockedBlock,
    });
    expect(
      item,
      'missing success omits the text object rather than materialising it',
    ).not.toHaveProperty('interactionText');
  });
});

describe('variant text generation (conditional-text.md §Content pipeline)', () => {
  it('CT-VAL-50: a well-formed variant reaches the generated catalogue verbatim with authoring stripped', async () => {
    const { parseCardSet } = await loadSchema();
    const { generateContent } = await loadGenerator();
    const cards = conformingCardSet();
    const base = cardText(cards, ROOMS_PATH);
    const withVariant = base
      .replace('    description: >-\n      A hall of five type bins.', () =>
        [
          '    description:',
          '      default: A hall of five type bins.',
          '      variants:',
          '        - when: { kind: flag-set, flag: bins-labelled }',
          '          text: A hall of five labelled bins.',
          '    authoring:',
          '      note: Variant generation fixture note.',
        ].join('\n'),
      )
      .replace('    initialRoom: room-binary-hall', () =>
        [
          '    initialRoom: room-binary-hall',
          '    refusalText:',
          '      default: The cache stays shut.',
          '      variants:',
          '        - when: { kind: flag-set, flag: bins-labelled }',
          '          text: The cache stays shut fast.',
        ].join('\n'),
      );
    expect(withVariant).toContain('A hall of five labelled bins.');
    const parsed = parseCardSet(withCard(cards, ROOMS_PATH, withVariant));
    expect(parsed.findings).toEqual([]);

    const result = generateContent(
      parsedSet(
        ...Object.entries(parsed.parsed).map(([path, data]) =>
          parsedCard(path, data),
        ),
      ),
    );
    expect(result.ok, findingText(result.findings)).toBe(true);
    const rooms = generatedFile(result.files, 'src/content/authored/rooms.ts');
    expect(rooms).toContain('"default":"A hall of five type bins."');
    expect(rooms).toContain('"text":"A hall of five labelled bins."');
    expect(rooms).not.toContain('Variant generation fixture note.');
    expect(rooms).not.toContain('"authoring"');
    const items = generatedFile(result.files, 'src/content/authored/items.ts');
    expect(items).toContain('"default":"The cache stays shut."');
    expect(items).toContain('"text":"The cache stays shut fast."');
  });
});
