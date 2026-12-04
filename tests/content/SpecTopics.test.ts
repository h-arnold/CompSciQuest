// Red tests for the spec-topic registry slice. Topic IDs resolve from the
// declared spec-topics card; the coverage-heading rule is retired. The CLI
// derives its registry options through the injected io, never from disk.
import { describe, expect, it } from 'vitest';
import {
  AREA_ID,
  ROOMS_PATH,
  SPEC_TOPICS_PATH,
  findingText,
  generatedFile,
  loadCli,
  loadGenerator,
  loadValidation,
  MemoryContentIo,
  parsedCard,
  parsedSet,
  type Finding,
  type ParsedCard,
  type ParsedCardSet,
  type ValidationOptions,
} from '../fixtures/contentToolchain';

const SPEC_TOPICS_OUT = 'src/content/authored/spec-topics.ts';

// Plan §3.7 Step B item 4 and §7 risk row: the registry safeguard is a hard
// content-ids finding with this exact message, never an unchecked-clause gap.
const REGISTRY_FINDING =
  'The spec-topic registry is missing or empty: a spec-topics card must declare a topics collection';

interface TopicEntry {
  readonly id: string;
  readonly title: string;
  readonly specReference: string;
  readonly codeLocation: string;
  readonly status: string;
  readonly evidence: string;
  readonly roomIds: readonly string[];
  readonly maxScore: number;
}

function entry(overrides: Partial<TopicEntry> = {}): TopicEntry {
  return {
    id: 'data-types',
    title: 'Data types',
    specReference: '§1.2.1',
    codeLocation: 'src/content/authored/rooms.ts',
    status: 'covered',
    evidence: 'The binary hall teaches the five types.',
    roomIds: ['room-binary-hall'],
    maxScore: 2,
    ...overrides,
  };
}

function specTopicsData(
  entries: readonly TopicEntry[],
): Record<string, unknown> {
  return { kind: 'spec-topics', topics: entries };
}

function topicsCard(entries: readonly TopicEntry[]): ParsedCardSet {
  const data = specTopicsData(entries);
  return parsedSet(parsedCard(SPEC_TOPICS_PATH, data));
}

function specTopicsCard(
  path: string,
  entries: readonly TopicEntry[],
): ParsedCard {
  return parsedCard(path, specTopicsData(entries));
}

function roomWithTopicIds(
  topicIds: readonly string[],
): Record<string, unknown> {
  return {
    id: 'room-binary-hall',
    title: 'Binary Hall',
    description: 'A hall of type bins.',
    exits: [],
    entryEffects: [],
    score: 0,
    topicIds,
  };
}

function roomsFragmentCard(topicIds: readonly string[]): ParsedCard {
  const room = roomWithTopicIds(topicIds);
  return parsedCard(ROOMS_PATH, {
    kind: 'area',
    areaId: AREA_ID,
    rooms: [room],
  });
}

function roomsFragment(topicIds: readonly string[]): ParsedCardSet {
  const card = roomsFragmentCard(topicIds);
  return parsedSet(card);
}

function withSpecTopics(
  fragment: ParsedCardSet,
  entries: readonly TopicEntry[],
): ParsedCardSet {
  const topics = specTopicsCard(SPEC_TOPICS_PATH, entries);
  return parsedSet(...fragment.cards, topics);
}

function findingsNamed(
  findings: readonly Finding[],
  token: string,
): readonly Finding[] {
  return findings.filter(
    (finding) =>
      finding.gate === 'content-ids' && finding.message.includes(token),
  );
}

function registryFindingsOf(findings: readonly Finding[]): readonly Finding[] {
  return findings.filter(
    (finding) =>
      finding.gate === 'content-ids' &&
      finding.message.includes('spec-topic registry'),
  );
}

function expectDuplicateTopic(findings: readonly Finding[], why: string): void {
  const reported = [...findingsNamed(findings, 'Duplicate artifact ID')].filter(
    (finding) => finding.message.includes('data-types'),
  );
  expect(reported.length, why).toBeGreaterThan(0);
}

describe('spec topics (content-toolchain.md §2)', () => {
  it('CT-TOPIC-01: duplicate topic ids are reported and the coverage-heading rule is retired', async () => {
    const { validateCards } = await loadValidation();

    // CR-06: two topics sharing one id inside one spec-topics card.
    const duplicated = topicsCard([
      entry(),
      entry({ evidence: 'A second declaration of the same id.' }),
    ]);
    const before = JSON.stringify(duplicated);
    const duplicateFindings = validateCards(duplicated, {});
    expectDuplicateTopic(
      duplicateFindings,
      'two topics sharing one id must be reported under content-ids',
    );
    expect(JSON.stringify(duplicated), 'the parsed input is unchanged').toBe(
      before,
    );

    // CR-07: the same duplicate split across two card paths is also reported.
    const split = parsedSet(
      specTopicsCard('a/spec-topics.yaml', [entry()]),
      specTopicsCard('b/spec-topics.yaml', [entry()]),
    );
    const splitFindings = validateCards(split, {});
    expectDuplicateTopic(
      splitFindings,
      'a topic id declared by two spec-topics cards must be reported across the card boundary',
    );

    // CR-08: the heading rule is retired. A declared topic absent from an
    // injected coverageTopicIds list is accepted, so no findings are reported.
    const declaredCard = topicsCard([entry()]);
    const headingFindings = validateCards(declaredCard, {
      coverageTopicIds: ['some-other-topic'],
    });
    expect(
      findingText(headingFindings),
      'a declared topic needs no coverage heading; the heading rule is retired',
    ).toBe('');
  });

  it('CT-TOPIC-02: topic references resolve against the declared spec-topic registry', async () => {
    const { validateCards } = await loadValidation();

    // CR-13: a room referencing an id the spec-topics card does not declare is
    // reported; the parsed input is unchanged.
    const undeclared = withSpecTopics(roomsFragment(['invented-topic']), [
      entry(),
    ]);
    const before = JSON.stringify(undeclared);
    const undeclaredFindings = validateCards(undeclared, {
      coverageTopicIds: ['data-types'],
    });
    expect(
      findingText(undeclaredFindings),
      'a reference outside the declared registry must be reported',
    ).toContain("Unknown topic ID 'invented-topic'");
    expect(JSON.stringify(undeclared), 'the parsed input is unchanged').toBe(
      before,
    );

    // CR-13: declaring the referenced id in the card clears the finding — the
    // declared registry alone resolves the reference, with nothing injected.
    const declared = withSpecTopics(roomsFragment(['invented-topic']), [
      entry(),
      entry({
        id: 'invented-topic',
        title: 'Invented topic',
        evidence: 'The binary hall also teaches the invented topic.',
      }),
    ]);
    const declaredFindings = validateCards(declared, {});
    expect(
      declaredFindings,
      'declaring the id in the spec-topics card must clear the reference finding',
    ).toEqual([]);

    // CR-13: removing the reference clears the finding with the injected list.
    const noReference = withSpecTopics(roomsFragment([]), [entry()]);
    const noReferenceFindings = validateCards(noReference, {
      coverageTopicIds: ['data-types'],
    });
    expect(
      noReferenceFindings,
      'a room without topic references must stay clean',
    ).toEqual([]);

    // CR-12: with no known ids (nothing injected, no declared topics entries)
    // and no registry flag, topic reference checks are skipped as before.
    const orphan = roomsFragment(['invented-topic']);
    const orphanFindings = validateCards(orphan, {});
    expect(
      orphanFindings,
      'with no registry at all the reference check must be skipped, not guessed',
    ).toEqual([]);
  });

  it('CT-TOPIC-03: a generated entry has exactly the eight SpecTopic fields', async () => {
    const { generateContent } = await loadGenerator();
    const result = generateContent(topicsCard([entry()]));

    expect(result.ok).toBe(true);
    const text = generatedFile(result.files, SPEC_TOPICS_OUT);
    for (const field of [
      'id',
      'title',
      'specReference',
      'codeLocation',
      'status',
      'evidence',
      'roomIds',
      'maxScore',
    ]) {
      expect(text, `the generated entry must carry ${field}`).toContain(field);
    }
    expect(
      text,
      'world/area indexing stays in SpecTopicCatalogue, not on the entry',
    ).not.toContain('worldId');
    expect(text).not.toContain('areaId');
  });

  it('CR-01 to CR-05: coverageOptions injects the declared registry ids through the io seam', async () => {
    const { runCli, coverageOptions } = await loadCli();

    // CR-01 and CR-02: the ids derive from the declared topics collection via
    // the io handle, and the registry flag rides on the same options object so
    // the whole-card-set CLI path inherits it.
    const withRegistry = new MemoryContentIo([
      { path: SPEC_TOPICS_PATH, text: CLI_SPEC_TOPICS_YAML },
    ]);
    const options = coverageOptions(withRegistry);
    expect(options).toEqual({
      topicOverlap: true,
      coverageTopicIds: ['data-types', 'number-conversion'],
      requireSpecTopicRegistry: true,
    });
    const serialised = JSON.stringify(options);
    expect(
      serialised,
      'no injected heading data may remain in the options',
    ).not.toContain('coverageHeadings');
    expect(serialised).not.toContain('uncheckedClauses');
    expect(serialised).not.toContain('coverage-topic-headings');

    // CR-04 and CR-03: no spec-topics card — the flag is still set, no ids are
    // injected, and no heading data is read from anywhere.
    const withoutRegistry = new MemoryContentIo();
    const bare = coverageOptions(withoutRegistry);
    expect(
      bare.requireSpecTopicRegistry,
      'the registry flag must be set even without a spec-topics card',
    ).toBe(true);
    expect(
      bare.coverageTopicIds,
      'a missing spec-topics card injects no ids',
    ).toBeUndefined();
    const bareSerialised = JSON.stringify(bare);
    expect(bareSerialised).not.toContain('coverageHeadings');
    expect(bareSerialised).not.toContain('coverage-topic-headings');

    // CR-05: an options-absent validate run gains no registry flag, so a
    // fragment io without a spec-topics card stays clean.
    const fragment = new MemoryContentIo([
      { path: ROOMS_PATH, text: CLI_ROOMS_YAML },
    ]);
    const run = runCli(['validate'], fragment);
    expect(
      run.stderr,
      'an options-absent validate run must stay clean',
    ).toEqual([]);
    expect(run.exitCode).toBe(0);
  });

  it('CR-09 to CR-11: a missing or empty spec-topic registry fails hard only when required', async () => {
    const { validateCards } = await loadValidation();
    const flag: ValidationOptions = { requireSpecTopicRegistry: true };

    // CR-09: a rooms-only fragment with the flag set emits a failing
    // content-ids finding, not an unverified-gap finding.
    const roomsOnly = roomsFragment([]);
    const before = JSON.stringify(roomsOnly);
    const findings = validateCards(roomsOnly, flag);
    const registry = registryFindingsOf(findings);
    expect(
      registry.length,
      'a missing registry must fail content-ids when the flag is set',
    ).toBeGreaterThan(0);
    expect(registry[0]).toMatchObject({
      path: ROOMS_PATH,
      entry: 'spec-topics',
      gate: 'content-ids',
      message: REGISTRY_FINDING,
    });
    expect(
      findingText(findings),
      'the safeguard must be a hard finding, not an unverified gap',
    ).not.toContain('Cannot check clause');
    expect(JSON.stringify(roomsOnly), 'the parsed input is unchanged').toBe(
      before,
    );

    // CR-10: an empty topics collection fails the same way.
    const emptyTopics = topicsCard([]);
    const emptyFindings = validateCards(emptyTopics, flag);
    const emptyRegistry = registryFindingsOf(emptyFindings);
    expect(
      emptyRegistry.length,
      'an empty registry must also fail',
    ).toBeGreaterThan(0);
    expect(emptyRegistry[0]).toMatchObject({
      path: SPEC_TOPICS_PATH,
      entry: 'spec-topics',
      gate: 'content-ids',
      message: REGISTRY_FINDING,
    });

    // CR-11: without the flag, fragment fixtures that deliberately omit the
    // spec-topics card stay clean of registry findings.
    const roomsWithoutFlag = validateCards(roomsOnly, {});
    expect(registryFindingsOf(roomsWithoutFlag)).toEqual([]);
    const emptyWithoutFlag = validateCards(emptyTopics, {});
    expect(registryFindingsOf(emptyWithoutFlag)).toEqual([]);

    // A declared registry satisfies the check without any other finding.
    const declaredCard = topicsCard([entry()]);
    const declaredFindings = validateCards(declaredCard, flag);
    expect(
      declaredFindings,
      'a declared registry must satisfy the check cleanly',
    ).toEqual([]);
  });
});

// Small declared YAML literals for the CLI seam tests. They are test data, not
// authored game content; nothing under docs/content is read or written.
const CLI_SPEC_TOPICS_YAML = `kind: spec-topics
status: approved

topics:
  - id: data-types
    title: Data types
    specReference: "§1.2.1"
    codeLocation: "src/content/authored/rooms.ts"
    status: covered
    evidence: The binary hall teaches the five types.
    roomIds: [room-binary-hall]
    maxScore: 2
  - id: number-conversion
    title: Number conversion
    specReference: "§1.2.1"
    codeLocation: "src/content/authored/rooms.ts"
    status: covered
    evidence: The counting deck teaches number conversion.
    roomIds: [room-counting-deck]
    maxScore: 2
`;

const CLI_ROOMS_YAML = `kind: area
areaId: ${AREA_ID}
status: draft

definition:
  id: area-${AREA_ID}
  worldId: world-${AREA_ID}
  name: The Switchyard
  startRoomId: room-binary-hall
  lives: 3

worlds:
  - id: world-${AREA_ID}
    name: The Switchyard
    areaIds: [area-${AREA_ID}]
    startAreaId: area-${AREA_ID}
    lives: 3

rooms:
  - id: room-binary-hall
    title: Binary Hall
    description: >-
      A hall of five type bins.
    exits: []
    score: 0
`;
