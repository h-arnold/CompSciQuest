// Card set entry point. Parses each card's YAML and assembles the shape
// findings owned by ./schema/findings.ts; the Zod envelope lives in
// ./schema/shapes.ts.
import { parse as parseYaml } from 'yaml';
import type { CardSet, Finding, ParseResult } from './contracts.ts';
import { asRecord } from './gates/common.ts';
import { cardFindings, shapeFinding } from './schema/findings.ts';

export function parseCardSet(cards: CardSet): ParseResult {
  const findings: Finding[] = [];
  const parsed: Record<string, Record<string, unknown>> = {};

  for (const file of cards.files) {
    let value: unknown;
    try {
      value = parseYaml(file.text);
    } catch (error: unknown) {
      const detail = error instanceof Error ? error.message : String(error);
      findings.push(
        shapeFinding(file.path, file.path, `YAML parse error: ${detail}`),
      );
      continue;
    }
    const record = asRecord(value);
    if (record === undefined) {
      findings.push(
        shapeFinding(file.path, file.path, 'A card must be a YAML mapping'),
      );
      continue;
    }
    findings.push(...cardFindings(record, file.path));
    parsed[file.path] = record;
  }

  return { findings, parsed };
}
