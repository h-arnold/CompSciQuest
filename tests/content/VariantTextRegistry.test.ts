// S2 variant registry: one registry-driven enumerator of variant-bearing text
// fields for room, item, scenery and topic owners, plus boot/authoring parity
// for its findings (plan §4.1; conditional-text.md §Content pipeline,
// §Validation; branch-matrix VT-05, VT-06, VT-08, VT-09, VT-10, VT-11, VT-14).
// All cards and bundles are in-memory literals.
import { describe, expect, it } from 'vitest';
import {
  textVariantsOf,
  variantConditionProblems,
  variantTextProblems,
} from '../../src/content/VariantTextValidation';
import { conditionTargetsOf } from '../../src/core/rules/ConditionValidation';
import { bundleOf, sharedFindings } from '../../tools/content/adapt';
import {
  LOCAL_FIXTURE_COVERAGE_TOPIC_IDS,
  loadValidator,
  problemMessages,
} from '../fixtures/content';
import {
  findingText,
  loadValidation,
  parsedCard,
  parsedSet,
  type ParsedCardSet,
} from '../fixtures/contentToolchain';
import {
  ACTOR_ID,
  CONVERSATION_TOPIC_ID,
  ITEM_ID,
  OTHER_ITEM_ID,
  ROOM_ID,
  VARIANT_NPCS_PATH,
  VARIANT_ROOMS_PATH,
  block,
  flagSet,
  variant,
  variantRoomCards,
  type Data,
} from '../fixtures/variantText';

const ITEM_FIELDS = [
  'description',
  'refusalText',
  'unlockText',
  'useText.success',
  'useText.blocked',
  'interactionText.success',
  'interactionText.blocked',
] as const;

const TOPIC_ID = 'topic-registry-alpha';
const SCENERY_ID = 'scenery-registry-rail';

function roomRecord(description: unknown): Data {
  return {
    id: ROOM_ID,
    title: 'Room Alpha',
    description,
    exits: [],
    entryEffects: [],
    score: 0,
  };
}

function itemRecord(overrides: Data = {}): Data {
  return {
    id: ITEM_ID,
    name: 'Alpha item',
    aliases: ['alpha'],
    portable: true,
    description: 'Alpha item text.',
    initialRoom: ROOM_ID,
    ...overrides,
  };
}

function topicRecord(id: string, responses: readonly unknown[]): Data {
  return {
    id,
    actorId: ACTOR_ID,
    match: { kind: 'askTell', objectIds: [] },
    isActive: flagSet(),
    responses,
    strategy: { kind: 'sequence' },
    effects: [],
  };
}

function asRecord(value: unknown): Data | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Data)
    : undefined;
}

// One card set carrying the fixture conversation topic with replaced responses.
function cardsWithTopicResponses(responses: readonly unknown[]): ParsedCardSet {
  const base = variantRoomCards();
  return parsedSet(
    ...base.cards.map((card) => {
      if (card.path !== VARIANT_NPCS_PATH) return card;
      const topics: unknown[] = Array.isArray(card.data['conversationTopics'])
        ? card.data['conversationTopics']
        : [];
      const rewritten = topics
        .map((entry) => asRecord(entry))
        .filter((record): record is Data => record !== undefined)
        .map((record) => ({ ...record, responses }));
      return parsedCard(card.path, {
        ...card.data,
        conversationTopics: rewritten,
      });
    }),
  );
}

function sceneryRecord(overrides: Data = {}): Data {
  return {
    id: SCENERY_ID,
    aliases: ['rail'],
    description: 'A brass rail.',
    ...overrides,
  };
}

function roomWithScenery(scenery: readonly Data[]): Data {
  return { ...roomRecord('Base room text.'), scenery };
}

// One card set carrying the fixture room with the supplied scenery entries.
function cardsWithScenery(scenery: readonly Data[]): ParsedCardSet {
  const base = variantRoomCards();
  return parsedSet(
    ...base.cards.map((card) => {
      if (card.path !== VARIANT_ROOMS_PATH) return card;
      const rooms: readonly unknown[] = Array.isArray(card.data['rooms'])
        ? card.data['rooms']
        : [];
      return parsedCard(card.path, {
        ...card.data,
        rooms: rooms.map((room) => {
          const record = asRecord(room);
          return record?.['id'] === ROOM_ID ? { ...record, scenery } : room;
        }),
      });
    }),
  );
}

describe('one registry-driven variant enumerator (plan §4.1)', () => {
  it('VT-05: a room description variant is enumerated with owner kind room', () => {
    const description = block([variant(flagSet(), 'Lit room.')], 'Dark room.');
    const entries = textVariantsOf([roomRecord(description)], [], []);

    expect(
      entries.map((entry) => [
        entry.ownerKind,
        entry.field,
        entry.kind,
        entry.text,
      ]),
    ).toEqual([
      ['room', 'description', 'default', 'Dark room.'],
      ['room', 'description', 'variant', 'Lit room.'],
    ]);
    expect(entries[0]?.owner).toBe(`Room '${ROOM_ID}'`);
  });

  it.each(ITEM_FIELDS)(
    'VT-06: item field %s is enumerated with owner kind item',
    (field) => {
      const text = block([variant(flagSet(), `${field} variant.`)], 'Base.');
      const [holder, key] = field.split('.', 2);
      const overrides: Data =
        holder === undefined || key === undefined
          ? { [field]: text }
          : { [holder]: { [key]: text } };
      const entries = textVariantsOf([], [itemRecord(overrides)], []);

      expect(entries).toHaveLength(2);
      for (const entry of entries) {
        expect(entry.ownerKind).toBe('item');
        expect(entry.field).toBe(field);
        expect(entry.owner).toBe(`Item '${ITEM_ID}'`);
      }
    },
  );

  it('VT-08: a topic response block is enumerated with owner kind topic, labelled with the topic ID', () => {
    const responses = [
      'A plain response.',
      block([variant(flagSet(), 'Topic variant.')], 'Topic default.'),
    ];
    const entries = textVariantsOf([], [], [topicRecord(TOPIC_ID, responses)]);

    expect(
      entries.map((entry) => [entry.ownerKind, entry.kind, entry.text]),
    ).toEqual([
      ['topic', 'default', 'Topic default.'],
      ['topic', 'variant', 'Topic variant.'],
    ]);
    for (const entry of entries) {
      expect(entry.owner).toContain(TOPIC_ID);
      expect(entry.ownerId).toBe(TOPIC_ID);
    }
  });

  it('VT-09: the registry is the single enumerator, so each owner kind yields exactly its documented field set', () => {
    const text = block([variant(flagSet(), 'Variant.')], 'Default.');
    const allItemFields: Data = {
      description: text,
      refusalText: text,
      unlockText: text,
      useText: { success: text, blocked: text },
      interactionText: { success: text, blocked: text },
    };
    const entries = textVariantsOf(
      [roomRecord(text)],
      [itemRecord(allItemFields)],
      [topicRecord(TOPIC_ID, [text, text])],
    );
    const fieldsOf = (kind: string): string[] => [
      ...new Set(
        entries
          .filter((entry) => entry.ownerKind === kind)
          .map((entry) => entry.field),
      ),
    ];

    expect(fieldsOf('room')).toEqual(['description']);
    expect(new Set(fieldsOf('item'))).toEqual(new Set(ITEM_FIELDS));
    // Each responses[] entry is its own registry field: two blocks yield a
    // default and a variant each.
    expect(entries.filter((entry) => entry.ownerKind === 'topic')).toHaveLength(
      4,
    );
    expect(
      new Set(
        entries
          .filter((entry) => entry.ownerKind === 'topic')
          .map((entry) => entry.ownerId),
      ),
    ).toEqual(new Set([TOPIC_ID]));
  });

  const GENERIC_CASES: readonly (readonly [string, Data, RegExp])[] = [
    [
      'a blank default',
      block([variant(flagSet())], ' '.repeat(3)),
      /default text is blank/u,
    ],
    [
      'a blank variant text',
      block([variant(flagSet(), '  ')]),
      /variant text is blank/u,
    ],
    [
      'a duplicate when',
      block([variant(flagSet(), 'First.'), variant(flagSet(), 'Second.')]),
      /duplicate variant condition/u,
    ],
    [
      'a shadowed variant',
      block([
        variant(flagSet(), 'Broad.'),
        variant(
          {
            kind: 'all',
            of: [flagSet(), { kind: 'has-item', itemId: OTHER_ITEM_ID }],
          },
          'Narrow.',
        ),
      ]),
      /shadowed by an earlier variant/u,
    ],
  ];

  it.each(GENERIC_CASES)(
    'VT-11: a topic response block with %s yields the same generic problem as room and item blocks',
    (_label, text, pattern) => {
      const roomProblems = variantTextProblems([roomRecord(text)], [], []);
      const itemProblems = variantTextProblems(
        [],
        [itemRecord({ description: text })],
        [],
      );
      const topicProblems = variantTextProblems(
        [],
        [],
        [topicRecord(TOPIC_ID, [text])],
      );

      expect(
        roomProblems.filter((problem) => pattern.test(problem)),
      ).toHaveLength(1);
      expect(
        itemProblems.filter((problem) => pattern.test(problem)),
      ).toHaveLength(1);
      expect(
        topicProblems.filter((problem) => pattern.test(problem)),
        `the topic block must yield the generic problem (${topicProblems.join('; ')})`,
      ).toHaveLength(1);
    },
  );

  it.each(GENERIC_CASES)(
    'VT-11: a scenery description block with %s yields the same generic problem as room and item blocks',
    (_label, text, pattern) => {
      const roomProblems = variantTextProblems([roomRecord(text)], [], []);
      const itemProblems = variantTextProblems(
        [],
        [itemRecord({ description: text })],
        [],
      );
      const sceneryProblems = variantTextProblems(
        [roomWithScenery([sceneryRecord({ description: text })])],
        [],
        [],
      );

      expect(
        roomProblems.filter((problem) => pattern.test(problem)),
      ).toHaveLength(1);
      expect(
        itemProblems.filter((problem) => pattern.test(problem)),
      ).toHaveLength(1);
      expect(
        sceneryProblems.filter((problem) => pattern.test(problem)),
        `the scenery block must yield the generic problem (${sceneryProblems.join('; ')})`,
      ).toHaveLength(1);
    },
  );

  it('VT-11: the room-description self-visit rule still fires only for room descriptions', () => {
    const text = block([variant({ kind: 'visited-room', roomId: ROOM_ID })]);
    const roomProblems = variantTextProblems([roomRecord(text)], [], []);
    expect(
      roomProblems.filter((problem) => /visit/u.test(problem)),
    ).toHaveLength(1);

    // The topic deliberately shares the room ID so only the owner-kind rule
    // can stop the self-visit walk from firing on a response.
    const topicProblems = variantTextProblems(
      [],
      [],
      [topicRecord(ROOM_ID, [text])],
    );
    expect(topicProblems.filter((problem) => /visit/u.test(problem))).toEqual(
      [],
    );
  });

  it('VT-14: an unresolved target in a topic response variant is reported with owner kind topic', () => {
    const missing = 'item-missing-topic-variant';
    const cards = cardsWithTopicResponses([
      block([variant({ kind: 'has-item', itemId: missing })]),
    ]);
    const bundle = bundleOf(cards);
    const targets = conditionTargetsOf(bundle);
    const problems = variantConditionProblems(
      bundle.rooms.all,
      bundle.items.all,
      bundle.conversationTopics.all,
      targets,
    );
    const topicProblems = problems.filter((problem) =>
      problem.message.includes(missing),
    );

    expect(topicProblems).toHaveLength(1);
    expect(topicProblems[0]?.ownerKind).toBe('topic');
    expect(topicProblems[0]?.ownerId).toBe('topic-conversation-alpha');

    const roomText = block([variant({ kind: 'has-item', itemId: missing })]);
    const roomProblems = variantConditionProblems(
      [roomRecord(roomText)],
      [],
      [],
      targets,
    );
    expect(
      roomProblems
        .filter((problem) => problem.message.includes(missing))
        .map((problem) => problem.ownerKind),
    ).toEqual(['room']);
  });

  it('VT-10: boot validateContent and content-ids report the same topic response variant problem', async () => {
    const missing = 'item-missing-topic-variant';
    const cards = cardsWithTopicResponses([
      block([variant({ kind: 'has-item', itemId: missing })]),
    ]);
    const validate = await loadValidator();
    const bootMessages = problemMessages(
      validate(bundleOf(cards), LOCAL_FIXTURE_COVERAGE_TOPIC_IDS),
    ).filter((problem) => problem.includes(missing));

    const { validateCards } = await loadValidation();
    const findings = validateCards(cards);
    const gateMessages = findings
      .filter(
        (finding) =>
          finding.gate === 'content-ids' && finding.message.includes(missing),
      )
      .map((finding) => finding.message);

    expect(
      bootMessages,
      `boot must enumerate the topic response variant (${findingText(findings)})`,
    ).toHaveLength(1);
    expect(gateMessages).toHaveLength(1);
    expect(gateMessages).toEqual(bootMessages);
    expect(
      findings.filter(
        (finding) =>
          finding.gate === 'world-graph' && finding.message.includes(missing),
      ),
      'the boot copy is subtracted so content-ids stays the single report',
    ).toEqual([]);
  });

  it('VT-10: boot validateContent and content-ids report the same scenery description variant problem', async () => {
    const missing = 'item-missing-scenery-variant';
    const description = block([variant({ kind: 'has-item', itemId: missing })]);
    const cards = cardsWithScenery([sceneryRecord({ description })]);
    const validate = await loadValidator();
    const bootMessages = problemMessages(
      validate(bundleOf(cards), LOCAL_FIXTURE_COVERAGE_TOPIC_IDS),
    ).filter((problem) => problem.includes(missing));

    const { validateCards } = await loadValidation();
    const findings = validateCards(cards);
    const gateMessages = findings
      .filter(
        (finding) =>
          finding.gate === 'content-ids' && finding.message.includes(missing),
      )
      .map((finding) => finding.message);

    expect(
      bootMessages,
      `boot must enumerate the scenery description variant (${findingText(findings)})`,
    ).toHaveLength(1);
    expect(gateMessages).toHaveLength(1);
    expect(gateMessages).toEqual(bootMessages);
    expect(
      findings.filter(
        (finding) =>
          finding.gate === 'world-graph' && finding.message.includes(missing),
      ),
      'the boot copy is subtracted so content-ids stays the single report',
    ).toEqual([]);
  });

  it('VT-12: a topic response variant finding names its owning card and entry', async () => {
    const missing = 'item-missing-topic-variant';
    const cards = cardsWithTopicResponses([
      block([variant({ kind: 'has-item', itemId: missing })]),
    ]);
    const { validateCards } = await loadValidation();
    const findings = validateCards(cards).filter((finding) =>
      finding.message.includes(missing),
    );

    expect(findings).toHaveLength(1);
    expect(findings[0]?.path).toBe(VARIANT_NPCS_PATH);
    expect(findings[0]?.entry).toBe(CONVERSATION_TOPIC_ID);
    expect(findings[0]?.gate).toBe('content-ids');
  });

  it('VT-12: a shape-level topic response problem is attributed to the topic card and entry through sharedFindings', () => {
    const blankDefault = block([variant(flagSet())], ' '.repeat(3));
    const cards = cardsWithTopicResponses([blankDefault]);
    const findings = sharedFindings(cards, {}).filter(
      (finding) =>
        finding.gate === 'shape' &&
        finding.message.includes('default text is blank'),
    );

    expect(findings).toHaveLength(1);
    expect(findings[0]?.path).toBe(VARIANT_NPCS_PATH);
    expect(findings[0]?.entry).toBe(CONVERSATION_TOPIC_ID);
  });

  it('VT-12: a scenery description variant finding names its owning card and entry', async () => {
    const missing = 'item-missing-scenery-variant';
    const description = block([variant({ kind: 'has-item', itemId: missing })]);
    const cards = cardsWithScenery([sceneryRecord({ description })]);
    const { validateCards } = await loadValidation();
    const findings = validateCards(cards).filter((finding) =>
      finding.message.includes(missing),
    );

    expect(findings).toHaveLength(1);
    expect(findings[0]?.path).toBe(VARIANT_ROOMS_PATH);
    expect(findings[0]?.entry).toBe(SCENERY_ID);
    expect(findings[0]?.gate).toBe('content-ids');
  });

  it('VT-12: a shape-level scenery problem is attributed to the room card and scenery entry through sharedFindings', () => {
    const blankDefault = block([variant(flagSet())], ' '.repeat(3));
    const cards = cardsWithScenery([
      sceneryRecord({ description: blankDefault }),
    ]);
    const findings = sharedFindings(cards, {}).filter(
      (finding) =>
        finding.gate === 'shape' &&
        finding.message.includes('default text is blank'),
    );

    expect(findings).toHaveLength(1);
    expect(findings[0]?.path).toBe(VARIANT_ROOMS_PATH);
    expect(findings[0]?.entry).toBe(SCENERY_ID);
  });
});
