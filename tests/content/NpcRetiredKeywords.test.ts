// Red tests for the split content gate modes (plan §1 item 7, §5 item 4;
// matrix E-03). Validate mode reports every retired `special` match as an
// npc-content finding; generate mode disables that clause, keeps topicOverlap
// enabled and emits no keyword matching. All cards are in-memory literals.
import { describe, expect, it } from 'vitest';
import {
  findingText,
  generatedFile,
  loadGenerator,
  loadValidation,
  type Finding,
} from '../fixtures/contentToolchain';
import {
  GENERATION_OPTIONS,
  specialKeywordCards,
  withOverlappingAskTell,
} from '../fixtures/npcRetiredKeywords';

const TOPICS_PATH = 'src/content/authored/conversation-topics.ts';

function specialFindings(findings: readonly Finding[]): readonly Finding[] {
  return findings.filter(
    (finding) =>
      finding.gate === 'npc-content' &&
      finding.message.toLowerCase().includes('special'),
  );
}

describe('retired keyword gate modes (content-toolchain.md §4, §5)', () => {
  it('E-03: validate mode reports a special match as an npc-content finding naming its card', async () => {
    const { validateCards } = await loadValidation();

    const findings = validateCards(specialKeywordCards(), {
      topicOverlap: true,
    });

    expect(specialFindings(findings).length).toBeGreaterThan(0);
    expect(
      specialFindings(findings).every((finding) =>
        finding.path.includes('npcs.yaml'),
      ),
      'the finding names the owning card',
    ).toBe(true);
    expect(findingText(specialFindings(findings))).toContain('lamplight');
  });

  it('E-03: generate mode disables the retired clause, succeeds and emits no keyword matching', async () => {
    const { generateContent } = await loadGenerator();

    const result = generateContent(specialKeywordCards(), GENERATION_OPTIONS);

    expect(result.ok).toBe(true);
    expect(specialFindings(result.findings)).toEqual([]);
    expect(
      generatedFile(result.files, TOPICS_PATH),
      'generated topics carry no keyword matching',
    ).not.toContain('"kind":"special"');
  });

  it('E-03: generate mode still runs the C7 topicOverlap proof', async () => {
    const { generateContent } = await loadGenerator();

    const result = generateContent(
      withOverlappingAskTell(specialKeywordCards()),
      GENERATION_OPTIONS,
    );

    expect(result.ok).toBe(false);
    expect(findingText(result.findings)).toMatch(/overlap|overlapping/iu);
  });
});
