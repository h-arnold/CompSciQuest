// Red tests for the quest card kind and its toolchain registrations. Cards are
// in-memory YAML strings through the deterministic fixture seam; no file under
// docs/content is read or written.
import { describe, expect, it } from 'vitest';
import {
  QUESTS_PATH,
  QUESTS_YAML,
  ROOMS_PATH,
  cardText,
  conformingCardSet,
  loadGenerator,
  loadSchema,
  parsedCard,
  parsedSet,
  withCard,
  type ParsedCard,
  type ParseResult,
} from '../fixtures/contentToolchain';

function records(value: unknown): readonly Record<string, unknown>[] {
  expect(Array.isArray(value), 'expected a list of records').toBe(true);
  return Array.isArray(value)
    ? (value as readonly Record<string, unknown>[])
    : [];
}

function parsedCards(result: ParseResult): readonly ParsedCard[] {
  return Object.entries(result.parsed).map(([path, data]) =>
    parsedCard(path, data),
  );
}

function questsOf(result: ParseResult): readonly Record<string, unknown>[] {
  const card = result.parsed[QUESTS_PATH];
  expect(card, `${QUESTS_PATH} must be in the parsed card set`).toBeDefined();
  return records(card?.['quests']);
}

describe('quest schema kind (quests.md §3-§4; quests-renderer plan §4)', () => {
  it('QR-R0-01: a quest card parses with nested steps, chains and refs intact', async () => {
    const { parseCardSet } = await loadSchema();

    const result = parseCardSet({
      files: [{ path: QUESTS_PATH, text: QUESTS_YAML }],
    });

    expect(
      result.findings,
      'a kind: quest card must raise no shape finding',
    ).toEqual([]);
    const [quest] = questsOf(result);
    const [group] = records(quest?.['steps']);
    const [chain] = records(group?.['chains']);
    const [step] = records(chain?.['steps']);

    expect(
      step?.['refs'],
      'nested refs must survive the passthrough { id } entry shape unchanged',
    ).toEqual({
      items: ['item-register-cache'],
      puzzles: ['puzzle-sort-types'],
    });

    // Negative half: the envelope is .passthrough(), so a raw `quests` key
    // would survive even with no registered collection shape. These two cards
    // are only rejected because `quests: entriesShape` is registered.
    const missingId = parseCardSet({
      files: [
        {
          path: QUESTS_PATH,
          text: 'kind: quest\nquests:\n  - room: room-binary-hall\n',
        },
      ],
    });
    expect(
      missingId.findings,
      'a quests entry without id must raise one shape finding',
    ).toHaveLength(1);
    expect(missingId.findings[0]?.path).toBe(QUESTS_PATH);
    expect(
      missingId.findings[0]?.entry,
      'the finding must name the quest kind',
    ).toBe('quest');
    expect(
      missingId.findings[0]?.message,
      'the finding must name the quests collection and entry position',
    ).toContain('quests.0.id');
    expect(
      missingId.parsed[QUESTS_PATH]?.['quests'],
      'the parser reports the malformed collection without rewriting it',
    ).toEqual([{ room: 'room-binary-hall' }]);

    const nonArray = parseCardSet({
      files: [{ path: QUESTS_PATH, text: 'kind: quest\nquests: not-a-list\n' }],
    });
    expect(
      nonArray.findings,
      'a non-array quests value must raise one shape finding',
    ).toHaveLength(1);
    expect(nonArray.findings[0]?.path).toBe(QUESTS_PATH);
    expect(
      nonArray.findings[0]?.entry,
      'the finding must name the quest kind',
    ).toBe('quest');
    expect(
      nonArray.findings[0]?.message,
      'the finding must name the quests collection',
    ).toContain('quests');
  });

  it('QR-R0-02: a quest node room is not a stray key while another kind still reports one', async () => {
    const { parseCardSet } = await loadSchema();

    // The operative text is quests-renderer plan §4: strayFindings only walks
    // collections named in COLLECTION_KEYS, and quests deliberately stays out,
    // so the quest node room: is never reached. content-toolchain.md §2 D4 is
    // the general rule the row cites.
    const quest = parseCardSet({
      files: [{ path: QUESTS_PATH, text: QUESTS_YAML }],
    });
    expect(
      quest.findings,
      'room: on a quest node is legal while quests stays out of COLLECTION_KEYS',
    ).toEqual([]);

    const strayRooms = cardText(conformingCardSet(), ROOMS_PATH).replace(
      '    score: 0',
      '    score: 0\n    room: room-binary-hall',
    );
    expect(strayRooms).toContain('room: room-binary-hall');

    const stray = parseCardSet({
      files: [{ path: ROOMS_PATH, text: strayRooms }],
    });
    expect(
      stray.findings,
      'a stray room: on another card kind must still be reported',
    ).toHaveLength(1);
    expect(stray.findings[0]?.message).toContain("Authoring key 'room'");
  });

  it('QR-R0-04: generation is byte-identical with and without a quests card', async () => {
    const { parseCardSet } = await loadSchema();
    const { generateContent } = await loadGenerator();

    const withoutQuests = parseCardSet(conformingCardSet());
    expect(withoutQuests.findings).toEqual([]);
    const withQuests = parseCardSet(
      withCard(conformingCardSet(), QUESTS_PATH, QUESTS_YAML),
    );
    expect(
      withQuests.findings,
      'the quests card must parse cleanly before it reaches generation',
    ).toEqual([]);

    const baseline = generateContent(parsedSet(...parsedCards(withoutQuests)));
    const extended = generateContent(parsedSet(...parsedCards(withQuests)));

    expect(baseline.ok, 'the base card set must generate cleanly').toBe(true);
    expect(extended.ok, 'a quests card must not block generation').toBe(true);
    expect(extended.findings).toEqual([]);
    expect(
      extended.files,
      'buildCatalogues ignores quests, so the emitted files and text are unchanged',
    ).toEqual(baseline.files);
  });
});
