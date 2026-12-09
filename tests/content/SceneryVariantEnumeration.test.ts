// VT-07, VT-13 and GAP-VT-02: scenery descriptions join the one variant
// enumerator, and overlapping scenery variants are a blocking shape finding
// (scoped-names-and-variants.md §4.1 and D2; conditional-text.md §Validation;
// content-toolchain.md §4). Cards are declared in-memory literals; no authored
// YAML is read except through the deterministic card fixture.
import { describe, expect, it } from 'vitest';
import {
  textVariantsOf,
  variantTextProblems,
} from '../../src/content/VariantTextValidation';
import {
  ROOMS_PATH,
  cardText,
  conformingCardSet,
  loadValidation,
  withCard,
} from '../fixtures/contentToolchain';
import { block, flagSet, variant } from '../fixtures/variantText';

const SCENERY_ID = 'scenery-alpha-rail';
const OWNER_ROOM_ID = 'room-alpha';
const ROOM_ANCHOR = '    exits: []\n    score: 0';

function sceneryRecord(description: unknown): Record<string, unknown> {
  return { id: SCENERY_ID, aliases: ['brass rail'], description };
}

function roomRecord(scenery: readonly unknown[]): Record<string, unknown> {
  return {
    id: OWNER_ROOM_ID,
    title: 'Room Alpha',
    description: 'Base room text.',
    exits: [],
    entryEffects: [],
    score: 0,
    scenery,
  };
}

function cardsWithScenery(variantLines: readonly string[]) {
  const original = cardText(conformingCardSet(), ROOMS_PATH);
  if (!original.includes(ROOM_ANCHOR)) {
    throw new Error('The deterministic rooms fixture anchor is missing.');
  }
  const scenery = [
    '    scenery:',
    `      - id: ${SCENERY_ID}`,
    '        aliases: [brass rail]',
    '        description:',
    '          default: The rail is still.',
    '          variants:',
    ...variantLines,
  ].join('\n');
  return withCard(
    conformingCardSet(),
    ROOMS_PATH,
    original.replace(
      ROOM_ANCHOR,
      () => `    exits: []\n${scenery}\n    score: 0`,
    ),
  );
}

describe('scenery joins the variant registry (plan §4.1)', () => {
  it('VT-07: a scenery description variant is enumerated with owner kind scenery', () => {
    const description = block(
      [variant(flagSet(), 'The rail hums.')],
      'The rail is still.',
    );
    const entries = textVariantsOf(
      [roomRecord([sceneryRecord(description)])],
      [],
      [],
    );

    expect(
      entries.map((entry) => [entry.ownerKind, entry.kind, entry.text]),
    ).toEqual([
      ['scenery', 'default', 'The rail is still.'],
      ['scenery', 'variant', 'The rail hums.'],
    ]);
    for (const entry of entries) {
      expect(entry.owner).toBe(`Scenery '${SCENERY_ID}'`);
      expect(entry.ownerId).toBe(SCENERY_ID);
      expect(entry.field).toContain('description');
    }
  });

  it('VT-13: two scenery variants that can both hold are rejected by the pairwise exclusivity check', () => {
    const overlapping = block([
      variant(flagSet('flag-alpha'), 'Alpha text.'),
      variant(flagSet('flag-beta'), 'Beta text.'),
    ]);
    const problems = variantTextProblems(
      [roomRecord([sceneryRecord(overlapping)])],
      [],
      [],
    );
    const sceneryProblems = problems.filter((problem) =>
      problem.includes(`Scenery '${SCENERY_ID}'`),
    );

    expect(sceneryProblems).toHaveLength(1);
    expect(sceneryProblems[0]).toMatch(/exclusi|overlap|both|at most one/iu);
  });

  it('VT-13 GUARD: exclusive scenery variants and overlapping room variants are accepted', () => {
    const exclusive = block([
      variant(flagSet('flag-alpha'), 'Alpha text.'),
      variant({ kind: 'not', of: flagSet('flag-alpha') }, 'Not alpha text.'),
    ]);
    const exclusiveScenery = [sceneryRecord(exclusive)];
    expect(variantTextProblems([roomRecord(exclusiveScenery)], [], [])).toEqual(
      [],
    );

    // D2 scopes the pairwise check to scenery blocks: an overlapping room
    // description keeps first-match order and is not rejected as exclusive.
    const overlapping = block([
      variant(flagSet('flag-alpha'), 'Alpha text.'),
      variant(flagSet('flag-beta'), 'Beta text.'),
    ]);
    expect(
      variantTextProblems(
        [{ ...roomRecord([]), description: overlapping }],
        [],
        [],
      ),
    ).toEqual([]);
  });

  it('VT-13 CONTROL: a shadowed scenery pair reports the shadowing finding only', () => {
    const shadowed = block([
      variant(
        { kind: 'any', of: [flagSet('flag-alpha'), flagSet('flag-beta')] },
        'Alpha or beta text.',
      ),
      variant(flagSet('flag-alpha'), 'Alpha text.'),
    ]);
    const problems = variantTextProblems(
      [roomRecord([sceneryRecord(shadowed)])],
      [],
      [],
    );
    const sceneryProblems = problems.filter((problem) =>
      problem.includes(`Scenery '${SCENERY_ID}'`),
    );

    expect(sceneryProblems).toHaveLength(1);
    expect(sceneryProblems[0]).toMatch(/shadowed by an earlier variant/u);
  });

  it('VT-13: an earlier scenery variant that entails a later one is still non-exclusive', () => {
    // The earlier `flag-alpha` entails the later `any(flag-alpha, flag-beta)`,
    // so both can hold at once. The pair is not shadowed (the later condition
    // does not entail the earlier one), so exclusivity must still report it.
    const reverseEntailment = block([
      variant(flagSet('flag-alpha'), 'Alpha text.'),
      variant(
        { kind: 'any', of: [flagSet('flag-alpha'), flagSet('flag-beta')] },
        'Alpha or beta text.',
      ),
    ]);
    const problems = variantTextProblems(
      [roomRecord([sceneryRecord(reverseEntailment)])],
      [],
      [],
    );
    const sceneryProblems = problems.filter((problem) =>
      problem.includes(`Scenery '${SCENERY_ID}'`),
    );

    expect(sceneryProblems).toHaveLength(1);
    expect(sceneryProblems[0]).toMatch(/exclusi|overlap|both|at most one/iu);
  });

  it('GAP-VT-02: an overlapping scenery variant is a blocking shape-gate error', async () => {
    const { validateCommand } = await loadValidation();

    const exclusive = validateCommand(
      cardsWithScenery([
        '            - when: { kind: flag-set, flag: data-types-known }',
        '              text: The rail hums.',
        '            - when: { kind: not, of: { kind: flag-set, flag: data-types-known } }',
        '              text: The rail waits.',
      ]),
    );
    expect(
      exclusive.findings.filter(
        (finding) =>
          finding.gate === 'shape' && finding.message.includes(SCENERY_ID),
      ),
    ).toEqual([]);

    const overlapping = validateCommand(
      cardsWithScenery([
        '            - when: { kind: flag-set, flag: data-types-known }',
        '              text: The rail hums.',
        '            - when: { kind: flag-set, flag: bins-labelled }',
        '              text: The rail is labelled.',
      ]),
    );
    const exclusivityFindings = overlapping.findings.filter(
      (finding) =>
        finding.gate === 'shape' &&
        finding.message.includes(SCENERY_ID) &&
        /exclusi|overlap|both|at most one/iu.test(finding.message),
    );

    expect(exclusivityFindings).toHaveLength(1);
    expect(exclusivityFindings[0]?.path).toBe(ROOMS_PATH);
    expect(overlapping.exitCode).not.toBe(0);
  });
});
