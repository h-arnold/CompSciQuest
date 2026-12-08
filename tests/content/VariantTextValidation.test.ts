// CT-VAL-05…07, 33…43, 48, 53: block blankness ownership, duplicate and
// shadowing findings, snapshot self-visit findings, flag-graph reach,
// gate-routing singleness and the T5 topic-complete exclusivity proof
// (conditional-text.md §Validation; npcs.md §10.1 for CT-VAL-53). Tested
// through validateCards / validateCommand; cards are in-memory literals.
import { describe, expect, it } from 'vitest';
import { bundleOf } from '../../tools/content/adapt.ts';
import {
  LOCAL_FIXTURE_COVERAGE_TOPIC_IDS,
  loadValidator,
} from '../fixtures/content';
import {
  ROOMS_PATH,
  cardText,
  conformingCardSet,
  findingText,
  loadValidation,
  parsedCard,
  parsedSet,
  withCard,
  type Finding,
  type ParsedCardSet,
} from '../fixtures/contentToolchain';
import {
  ACTOR_ID,
  ITEM_ID,
  OTHER_ITEM_ID,
  OTHER_ROOM_ID,
  ROOM_ID,
  SPEC_TOPIC_ID,
  VARIANT_ROOMS_PATH,
  VARIANT_SECOND_ROOMS_PATH,
  block,
  flagSet,
  gateFindings,
  mentions,
  problemsMention,
  variant,
  variantCardsWithSecondRoomCard,
  variantRoomCards,
} from '../fixtures/variantText';

async function shapeFor(cards: ParsedCardSet): Promise<readonly Finding[]> {
  const { validateCards } = await loadValidation();
  const before = JSON.stringify(cards);
  const findings = gateFindings(validateCards(cards), 'shape');
  expect(JSON.stringify(cards), 'validation must not mutate the cards').toBe(
    before,
  );
  return findings;
}

function roomBlock(
  variants: readonly ReturnType<typeof variant>[],
): ParsedCardSet {
  return variantRoomCards({ description: block(variants) });
}

async function shapeForRoomVariants(
  variants: readonly ReturnType<typeof variant>[],
): Promise<readonly Finding[]> {
  const description = block(variants);
  return shapeFor(variantRoomCards({ description }));
}

function expectOneShapeFor(findings: readonly Finding[], token: string): void {
  const matching = mentions(findings, token);
  expect(
    matching,
    `exactly one shape finding must name '${token}' (${findingText(findings)})`,
  ).toHaveLength(1);
  expect(matching[0]?.gate).toBe('shape');
}

describe('variant text ownership and shadowing (conditional-text.md §Validation)', () => {
  it('CT-VAL-05: a blank block default is reported once by the single block-blankness owner', async () => {
    const entry = variant(flagSet());
    const description = block([entry], ' '.repeat(3));
    const findings = await shapeFor(variantRoomCards({ description }));
    expectOneShapeFor(findings, ROOM_ID);
  });

  it('CT-VAL-06: a blank variant text in an item card names that card path and the item id as entry, exactly once', async () => {
    const entry = variant(flagSet(), ' '.repeat(3));
    const description = block([entry]);
    const cards = variantRoomCards({
      itemOverrides: { description },
    });
    const findings = await shapeFor(cards);
    const matching = mentions(findings, ITEM_ID);
    expect(matching).toHaveLength(1);
    expect(matching[0]?.path).toBe(VARIANT_ROOMS_PATH);
    expect(matching[0]?.entry).toBe(ITEM_ID);
    expect(matching[0]?.gate).toBe('shape');
  });

  it('CT-VAL-07: a blank variant text in a room card names the owning room card and room id, not the first card', async () => {
    const entry = variant(flagSet(), ' ');
    const description = block([entry]);
    const cards = variantCardsWithSecondRoomCard(description);
    const findings = await shapeFor(cards);
    const matching = mentions(findings, ROOM_ID);
    expect(matching).toHaveLength(1);
    expect(matching[0]?.path).toBe(VARIANT_SECOND_ROOMS_PATH);
    expect(matching[0]?.entry).toBe(ROOM_ID);
  });

  it('CT-VAL-33: two identical when values report exactly one duplicate finding and no shadow finding', async () => {
    const findings = await shapeForRoomVariants([
      variant(flagSet(), 'First text.'),
      variant(flagSet(), 'Second text.'),
    ]);
    const matching = mentions(findings, ROOM_ID);
    expect(matching).toHaveLength(1);
    expect(matching[0]?.message).toMatch(/duplicat/iu);
  });

  it('CT-VAL-34: two topic-complete variants with the same topic report the duplicate once', async () => {
    const when = { kind: 'topic-complete', topicId: SPEC_TOPIC_ID };
    const findings = await shapeForRoomVariants([
      variant(when, 'First text.'),
      variant(when, 'Second text.'),
    ]);
    const matching = mentions(findings, ROOM_ID);
    expect(matching).toHaveLength(1);
    expect(matching[0]?.message).toMatch(/duplicat/iu);
  });

  it('CT-VAL-35: a later variant narrower than an earlier one is reported shadowed', async () => {
    const narrower = {
      kind: 'all',
      of: [flagSet(), { kind: 'has-item', itemId: OTHER_ITEM_ID }],
    };
    const findings = await shapeForRoomVariants([
      variant(flagSet(), 'Broad text.'),
      variant(narrower, 'Narrow text.'),
    ]);
    const matching = mentions(findings, ROOM_ID);
    expect(matching).toHaveLength(1);
    expect(matching[0]?.message).toMatch(
      /shadow|unreachable|covered|earlier/iu,
    );
  });

  it('CT-VAL-36: an earlier narrower variant does not shadow a later broader one', async () => {
    const narrower = {
      kind: 'all',
      of: [flagSet(), { kind: 'has-item', itemId: OTHER_ITEM_ID }],
    };
    const control = await shapeForRoomVariants([
      variant(flagSet(), 'Broad text.'),
      variant(narrower, 'Narrow text.'),
    ]);
    expect(mentions(control, ROOM_ID).length).toBeGreaterThan(0);

    const findings = await shapeForRoomVariants([
      variant(narrower, 'Narrow text.'),
      variant(flagSet(), 'Broad text.'),
    ]);
    expect(
      mentions(findings, ROOM_ID),
      'the later broad variant is reachable, so no shadow finding may name this room',
    ).toEqual([]);
  });

  it('CT-VAL-48: duplicate detection is structural deep equality ignoring key order recursively; differing extra keys are not duplicates', async () => {
    const keyOrderPair = roomBlock([
      variant({ kind: 'flag-set', flag: 'flag-alpha' }, 'First text.'),
      variant({ flag: 'flag-alpha', kind: 'flag-set' }, 'Second text.'),
    ]);
    const keyOrderFindings = mentions(await shapeFor(keyOrderPair), ROOM_ID);
    expect(keyOrderFindings).toHaveLength(1);
    expect(keyOrderFindings[0]?.message).toMatch(/duplicat/iu);

    const nestedPair = roomBlock([
      variant(
        {
          kind: 'all',
          of: [flagSet(), { kind: 'has-item', itemId: OTHER_ITEM_ID }],
        },
        'First text.',
      ),
      variant(
        {
          of: [
            { flag: 'flag-alpha', kind: 'flag-set' },
            { itemId: OTHER_ITEM_ID, kind: 'has-item' },
          ],
          kind: 'all',
        },
        'Second text.',
      ),
    ]);
    expect(mentions(await shapeFor(nestedPair), ROOM_ID)).toHaveLength(1);

    const differingExtraKey = roomBlock([
      variant(
        { kind: 'flag-set', flag: 'flag-alpha', bogus: true },
        'First text.',
      ),
      variant(flagSet(), 'Second text.'),
    ]);
    const differingFindings = await shapeFor(differingExtraKey);
    const differingDuplicates = mentions(differingFindings, ROOM_ID).filter(
      (finding) => /duplicat/iu.test(finding.message),
    );
    expect(
      differingDuplicates,
      'conditions differing by an extra key are not structural duplicates',
    ).toEqual([]);
  });
});

describe('self-visit snapshot findings (conditional-text.md §Validation)', () => {
  it('CT-VAL-37: visited-room naming the owning room in its own description is a shape finding', async () => {
    const findings = await shapeFor(
      roomBlock([variant({ kind: 'visited-room', roomId: ROOM_ID })]),
    );
    const matching = mentions(findings, ROOM_ID);
    expect(matching.length).toBeGreaterThan(0);
    expect(findingText(matching)).toMatch(/visit/iu);
  });

  it('CT-VAL-38: visited-room naming the owning room in an exit precondition authored with conditions is a shape finding', async () => {
    const findings = await shapeFor(
      variantRoomCards({
        exits: [
          {
            direction: 'east',
            targetRoomId: OTHER_ROOM_ID,
            conditions: [{ kind: 'visited-room', roomId: ROOM_ID }],
          },
        ],
      }),
    );
    const matching = mentions(findings, ROOM_ID);
    expect(matching.length).toBeGreaterThan(0);
    expect(findingText(matching)).toMatch(/visit/iu);
  });

  it('CT-VAL-39: a self-visit condition nested inside not is found in both a description variant and an exit precondition', async () => {
    const nestedNot = {
      kind: 'not',
      of: { kind: 'visited-room', roomId: ROOM_ID },
    };
    const descriptionFindings = await shapeFor(roomBlock([variant(nestedNot)]));
    expect(mentions(descriptionFindings, ROOM_ID).length).toBeGreaterThan(0);

    const exitFindings = await shapeFor(
      variantRoomCards({
        exits: [
          {
            direction: 'east',
            targetRoomId: OTHER_ROOM_ID,
            conditions: [nestedNot],
          },
        ],
      }),
    );
    expect(mentions(exitFindings, ROOM_ID).length).toBeGreaterThan(0);
  });

  it('CT-VAL-40: visited-room naming another room, and an item variant naming its room, raise no self-visit finding', async () => {
    const control = await shapeFor(
      roomBlock([variant({ kind: 'visited-room', roomId: ROOM_ID })]),
    );
    expect(mentions(control, ROOM_ID).length).toBeGreaterThan(0);

    const otherRoom = await shapeFor(
      roomBlock([variant({ kind: 'visited-room', roomId: OTHER_ROOM_ID })]),
    );
    expect(mentions(otherRoom, ROOM_ID)).toEqual([]);

    const itemEntry = variant({ kind: 'visited-room', roomId: ROOM_ID });
    const itemDescription = block([itemEntry]);
    const itemCards = variantRoomCards({
      itemOverrides: { description: itemDescription },
    });
    const itemFindings = await shapeFor(itemCards);
    expect(mentions(itemFindings, ITEM_ID)).toEqual([]);
  });
});

describe('variant gate routing and flag graph (conditional-text.md §Validation)', () => {
  it('CT-VAL-41: an unproduced flag-set flag in a variant is a flag-graph finding through the existing walk', async () => {
    const { validateCards } = await loadValidation();
    const entry = variant(flagSet('flag-unproduced-variant'));
    const cards = roomBlock([entry]);
    const findings = gateFindings(validateCards(cards), 'flag-graph');
    expect(
      mentions(findings, 'flag-unproduced-variant').length,
    ).toBeGreaterThan(0);
  });

  it('CT-VAL-42: an unresolved variant condition reports exactly once under content-ids at content:validate, with no world-graph copy', async () => {
    const { validateCommand } = await loadValidation();
    const cards = conformingCardSet();
    const base = cardText(cards, ROOMS_PATH);
    const anchor = '    description: >-\n      A hall of five type bins.';
    expect(base).toContain(anchor);
    const variantBlock = [
      '    description:',
      '      default: A hall of five type bins.',
      '      variants:',
      '        - when: { kind: has-item, itemId: item-missing-variant }',
      '          text: A variant hall.',
    ].join('\n');
    const result = validateCommand(
      withCard(
        cards,
        ROOMS_PATH,
        base.replace(anchor, () => variantBlock),
      ),
    );
    const matching = mentions(result.findings, 'item-missing-variant');
    expect(matching).toHaveLength(1);
    expect(matching[0]?.gate).toBe('content-ids');
    expect(
      mentions(
        gateFindings(result.findings, 'world-graph'),
        'item-missing-variant',
      ),
    ).toEqual([]);
  });

  it('CT-VAL-43: a blank variant text reports exactly once under shape at content:validate, with no world-graph copy', async () => {
    const { validateCommand } = await loadValidation();
    const cards = conformingCardSet();
    const base = cardText(cards, ROOMS_PATH);
    const anchor = '    description: >-\n      A hall of five type bins.';
    expect(base).toContain(anchor);
    const blankVariant = [
      '    description:',
      '      default: A hall of five type bins.',
      '      variants:',
      '        - when: { kind: flag-set, flag: bins-labelled }',
      '          text: "   "',
    ].join('\n');
    const result = validateCommand(
      withCard(
        cards,
        ROOMS_PATH,
        base.replace(anchor, () => blankVariant),
      ),
    );
    const shapeMatching = mentions(
      gateFindings(result.findings, 'shape'),
      'room-binary-hall',
    );
    expect(shapeMatching).toHaveLength(1);
    expect(
      mentions(
        gateFindings(result.findings, 'world-graph'),
        'room-binary-hall',
      ),
    ).toEqual([]);
  });

  it('CT-VAL-13 singleness (review minor): a when with missing or non-string kind reports exactly once under content-ids at content:validate and is rejected at boot', async () => {
    const { validateCommand } = await loadValidation();
    const validate = await loadValidator();
    const anchor = '    description: >-\n      A hall of five type bins.';
    const cases: readonly (readonly [string, unknown])[] = [
      ['{}', {}],
      ['{ kind: 42 }', { kind: 42 }],
    ];
    for (const [whenYaml, when] of cases) {
      const cards = conformingCardSet();
      const base = cardText(cards, ROOMS_PATH);
      expect(base).toContain(anchor);
      const malformedKindBlock = [
        '    description:',
        '      default: A hall of five type bins.',
        '      variants:',
        `        - when: ${whenYaml}`,
        '          text: A variant hall.',
      ].join('\n');
      const result = validateCommand(
        withCard(
          cards,
          ROOMS_PATH,
          base.replace(anchor, () => malformedKindBlock),
        ),
      );
      expect(
        result.findings,
        `a malformed when kind (${whenYaml}) must report exactly once in total, through the condition owner only`,
      ).toHaveLength(1);
      expect(result.findings[0]?.gate).toBe('content-ids');
      expect(
        gateFindings(result.findings, 'shape'),
        'no shape copy of the malformed-kind defect may appear',
      ).toEqual([]);

      const entry = variant(when);
      const description = block([entry]);
      const bootCards = variantRoomCards({ description });
      const bundle = bundleOf(bootCards);
      const problems = validate(bundle, LOCAL_FIXTURE_COVERAGE_TOPIC_IDS);
      const hits = problemsMention(problems, ROOM_ID);
      expect(
        hits.length,
        'boot must also reject a variant when with a missing or non-string kind',
      ).toBeGreaterThan(0);
    }
  });

  it('singleness (review label divergence): an italic-direction defect on a room with a non-string id reports exactly once under shape with a non-empty entry', async () => {
    const { validateCommand } = await loadValidation();
    const cards = conformingCardSet();
    const base = cardText(cards, ROOMS_PATH);
    const idAnchor = '  - id: room-binary-hall';
    const descriptionAnchor =
      '    description: >-\n      A hall of five type bins.';
    expect(base).toContain(idAnchor);
    expect(base).toContain(descriptionAnchor);
    const malformed = base
      .replace(idAnchor, () => '  - id: 42')
      .replace(
        descriptionAnchor,
        () =>
          '    description: A hall with a passage *north* that is not declared.',
      );
    const result = validateCommand(withCard(cards, ROOMS_PATH, malformed));
    const italicFindings = result.findings.filter((finding) =>
      /italic/iu.test(finding.message),
    );
    expect(
      italicFindings,
      'the italic-direction defect must report exactly once in total, with no world-graph copy from the diverged room label',
    ).toHaveLength(1);
    expect(italicFindings[0]?.gate).toBe('shape');
    expect(
      italicFindings[0]?.entry,
      'the finding entry must be non-empty even when the room id is not a string',
    ).not.toBe('');
    expect(
      gateFindings(result.findings, 'world-graph').filter((finding) =>
        /italic/iu.test(finding.message),
      ),
    ).toEqual([]);
  });
});

describe('topic-complete exclusivity through the T5 proof (CT-VAL-53)', () => {
  it('CT-VAL-53: not topic-complete and topic-complete isActive topics that otherwise overlap raise no T5 finding', async () => {
    const { validateCards } = await loadValidation();
    const topic = (id: string, isActive: unknown) => ({
      id,
      actorId: ACTOR_ID,
      match: { kind: 'askTell', objectIds: [SPEC_TOPIC_ID] },
      isActive,
      responses: ['A reply about data types.'],
      strategy: { kind: 'once' },
      effects: [],
      prompt: '(You could ask about data types.)',
    });
    const cards = (topics: readonly ReturnType<typeof topic>[]) =>
      parsedSet(
        parsedCard('zone-alpha/npcs.yaml', {
          kind: 'npc',
          areaId: 'zone-alpha',
          actors: [
            {
              id: ACTOR_ID,
              aliases: ['archivist'],
              initialStateId: 'actorstate-ready',
            },
          ],
          actorStates: [
            {
              id: 'actorstate-ready',
              stateDesc: 'Ready to explain.',
              specialDesc: 'An archivist waits.',
            },
          ],
          conversationTopics: topics,
        }),
      );
    const overlapFindings = (topics: readonly ReturnType<typeof topic>[]) =>
      validateCards(cards(topics), { topicOverlap: true }).filter(
        (finding) =>
          finding.gate === 'npc-content' && /overlap/iu.test(finding.message),
      );

    const control = overlapFindings([
      topic('topic-alpha', flagSet()),
      topic('topic-beta', flagSet()),
    ]);
    expect(
      control.length,
      'control: two topics on the same input with the same isActive must overlap',
    ).toBeGreaterThan(0);

    const complementary = overlapFindings([
      topic('topic-alpha', {
        kind: 'topic-complete',
        topicId: SPEC_TOPIC_ID,
      }),
      topic('topic-beta', {
        kind: 'not',
        of: { kind: 'topic-complete', topicId: SPEC_TOPIC_ID },
      }),
    ]);
    expect(
      complementary,
      'the moved reasoner must prove the topic-complete pair exclusive',
    ).toEqual([]);
  });
});
