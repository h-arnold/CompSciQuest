// DM-VALIDATE-1 red tests for the npc-content topic prompt guard. Every card is
// declared in memory. No authored YAML file, file system, wall clock or browser
// storage is used. The runtime DTO stays tolerant of missing prompts, so these
// assertions exercise the authoring gate reached by validateCards().
import { describe, expect, it } from 'vitest';
import {
  AREA_ID,
  findingText,
  loadValidation,
  parsedCard,
  parsedSet,
  type Finding,
} from '../fixtures/contentToolchain';

type Data = Record<string, unknown>;

const NPCS_PATH = `${AREA_ID}/npcs.yaml`;
const TOPIC_ID = 'topic-engineer-register';
const NORMAL_PROMPT = '(You could ask the engineer about the register.)';

function actor(): Data {
  return {
    id: 'npc-engineer',
    aliases: ['engineer'],
    initialStateId: 'actorstate-ready',
  };
}

function topic(overrides: Data = {}): Data {
  return {
    id: TOPIC_ID,
    actorId: 'npc-engineer',
    match: { kind: 'askTell', objectIds: ['register'] },
    isActive: { kind: 'not', of: { kind: 'flag-set', flag: 'register-known' } },
    responses: ['The register records the count.'],
    strategy: { kind: 'once' },
    effects: [],
    ...overrides,
  };
}

function idOf(entry: Data): string {
  return typeof entry['id'] === 'string' ? entry['id'] : '';
}

function npcCards(topics: readonly Data[]) {
  return parsedSet(
    parsedCard(NPCS_PATH, {
      kind: 'npc',
      areaId: AREA_ID,
      actors: [actor()],
      actorStates: [
        { id: 'actorstate-ready', stateDesc: 'Ready.', specialDesc: 'Waits.' },
      ],
      conversationTopics: topics,
      conversationNodes: [
        {
          id: 'node-engineer-register',
          actorId: 'npc-engineer',
          isSticky: false,
          topicIds: topics.map((entry) => idOf(entry)),
          defaultTopicId: idOf(topics[0] ?? {}),
          authoring: { reserved: true, note: 'Reserved teaching beat.' },
        },
      ],
    }),
  );
}

function npcFindings(findings: readonly Finding[]): readonly Finding[] {
  return findings.filter((finding) => finding.gate === 'npc-content');
}

function assertLocatable(finding: Finding | undefined, entry: string): void {
  expect(finding, 'an offending topic must yield a finding').toBeDefined();
  if (finding === undefined) return;
  expect(finding.gate).toBe('npc-content');
  expect(finding.path).toBe(NPCS_PATH);
  expect(finding.entry).toBe(entry);
  expect(
    finding.message.length > 0 &&
      finding.message.toLowerCase().includes('prompt'),
    'the finding must explain that the topic prompt is the problem',
  ).toBe(true);
}

describe('DM-VALIDATE-1 authored conversation topic prompts', () => {
  it('DM-VALIDATE-1: a topic with no prompt field yields one finding naming its card and id', async () => {
    const { validateCards } = await loadValidation();
    const cards = npcCards([topic()]);
    const before = JSON.stringify(cards);

    const findings = npcFindings(validateCards(cards));
    expect(findings).toHaveLength(1);
    assertLocatable(findings[0], TOPIC_ID);
    expect(JSON.stringify(cards)).toBe(before);
  });

  it('DM-VALIDATE-1: an empty, whitespace only or parentheses only prompt yields the same finding', async () => {
    const { validateCards } = await loadValidation();
    const blankPrompts = [
      { id: 'topic-empty', prompt: '' },
      { id: 'topic-whitespace', prompt: ' '.repeat(3) },
      { id: 'topic-parens', prompt: '()' },
      { id: 'topic-parens-space', prompt: '(   )' },
    ] as const;

    for (const blank of blankPrompts) {
      const cards = npcCards([topic({ id: blank.id, prompt: blank.prompt })]);
      const before = JSON.stringify(cards);

      const findings = npcFindings(validateCards(cards));
      expect(
        findings,
        `prompt '${blank.prompt}' must be rejected`,
      ).toHaveLength(1);
      assertLocatable(findings[0], blank.id);
      expect(JSON.stringify(cards)).toBe(before);
    }
  });

  it('DM-VALIDATE-1: a topic with a normal prompt yields no finding', async () => {
    const { validateCards } = await loadValidation();
    const cards = npcCards([topic({ prompt: NORMAL_PROMPT })]);
    const before = JSON.stringify(cards);

    const findings = npcFindings(validateCards(cards));
    expect(findingText(findings)).toBe('');
    expect(findings).toHaveLength(0);
    expect(JSON.stringify(cards)).toBe(before);
  });

  it('DM-VALIDATE-1: several offending topics yield one finding each in one run', async () => {
    const { validateCards } = await loadValidation();
    const offendingIds = [
      'topic-absent',
      'topic-empty',
      'topic-parens',
    ] as const;
    const cards = npcCards([
      topic({ id: offendingIds[0] }),
      topic({ id: offendingIds[1], prompt: '' }),
      topic({ id: offendingIds[2], prompt: '()' }),
      topic({ id: 'topic-with-prompt', prompt: NORMAL_PROMPT }),
    ]);
    const before = JSON.stringify(cards);

    const findings = npcFindings(validateCards(cards));
    expect(findings).toHaveLength(offendingIds.length);
    for (const id of offendingIds) {
      const matches = findings.filter((finding) => finding.entry === id);
      expect(
        matches,
        `topic '${id}' must yield exactly one finding`,
      ).toHaveLength(1);
      assertLocatable(matches[0], id);
    }
    expect(
      findings.some((finding) => finding.entry === 'topic-with-prompt'),
    ).toBe(false);
    expect(JSON.stringify(cards)).toBe(before);
  });
});
