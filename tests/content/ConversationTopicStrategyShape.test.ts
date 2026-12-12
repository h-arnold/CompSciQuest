// Matrix QR-ATT-17: the conversation-topic shape types `strategy` as an
// object with any string `kind` and leaves the field optional, so a known
// kind, an unknown string kind and an absent strategy all parse, while a
// scalar or list strategy is a shape finding naming the topic entry. The
// renderer's raw-kind print (QR-ATT-13) needs the unknown kind to stay
// reachable. The conversation-topic shape cases remain owned by
// VariantTextSchema.test.ts (CT-VAL-50); this file exists only because that
// suite is at the 600-line cap. Cards are in-memory literals: no card under
// docs/content is read and nothing is written.
import { describe, expect, it } from 'vitest';
import {
  findingText,
  loadSchema,
  loadValidation,
  type ParseResult,
} from '../fixtures/contentToolchain';
import { gateFindings } from '../fixtures/variantText';

const NPCS_PATH = 'zone-alpha/npcs.yaml';

// One npc card whose single conversation topic carries the given YAML
// `strategy:` line (or none when the line is empty), so exactly the
// strategy field varies between cases.
function topicCard(strategyLine: string): string {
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
    '      - A plain response.',
    ...(strategyLine.length === 0 ? [] : [strategyLine]),
    '    prompt: (Ask about alpha.)',
    '',
  ].join('\n');
}

function cardWithStrategy(strategyLine: string) {
  return { path: NPCS_PATH, text: topicCard(strategyLine) };
}

function authoredKind(result: ParseResult): unknown {
  const card = result.parsed[NPCS_PATH];
  const topics = card?.['conversationTopics'] as
    readonly Record<string, unknown>[] | undefined;
  const strategy = topics?.[0]?.['strategy'] as
    Record<string, unknown> | undefined;
  return strategy?.['kind'];
}

describe('conversation topic strategy shape (npcs.md §8, QR-ATT-17)', () => {
  // QR-ATT-16 note: this case was written beside CT-VAL-50 in
  // VariantTextSchema.test.ts and moved here unchanged when that suite
  // reached the 600-line cap. Its body is the same as when it went red.
  it('QR-ATT-17: a conversation topic strategy is typed as an object with any string kind, and a scalar or list strategy is a shape finding', async () => {
    const { parseCardSet } = await loadSchema();

    const known = parseCardSet({
      files: [cardWithStrategy('    strategy: { kind: rotating }')],
    });
    expect(known.findings, 'a known kind parses').toEqual([]);

    const unknown = parseCardSet({
      files: [cardWithStrategy('    strategy: { kind: anyUnknownWord }')],
    });
    expect(
      unknown.findings,
      'any non-empty string kind parses, so the raw-kind render stays reachable',
    ).toEqual([]);
    expect(authoredKind(unknown), 'the kind stays verbatim').toBe(
      'anyUnknownWord',
    );

    const absent = parseCardSet({ files: [cardWithStrategy('')] });
    expect(
      absent.findings,
      'the field stays optional, so an absent strategy parses',
    ).toEqual([]);

    for (const malformed of ['    strategy: once', '    strategy: [once]']) {
      const result = parseCardSet({ files: [cardWithStrategy(malformed)] });
      const shape = gateFindings(result.findings, 'shape');
      expect(shape, `one finding for ${malformed}`).toHaveLength(1);
      expect(shape[0]?.entry).toBe('topic-schema-alpha');
      expect(findingText(shape)).toContain('strategy');
    }
  });

  it('QR-ATT-17: a topic with a known kind passes validation with no shape finding', async () => {
    const { validateCommand } = await loadValidation();
    const result = validateCommand({
      files: [cardWithStrategy('    strategy: { kind: sequence }')],
    });
    expect(gateFindings(result.findings, 'shape')).toEqual([]);
  });
});
