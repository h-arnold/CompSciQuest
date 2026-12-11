// Content generation (content-toolchain.md §5). Validation runs first; on
// success each kind is emitted once, in directory-then-file declaration order.
// Catalogue assembly itself lives in catalogues.ts so the quest gate can
// assemble a render index without recursing through this validation path.

import type {
  GeneratedFile,
  GenerationResult,
  ParsedCardSet,
  ValidationOptions,
} from './contracts.ts';
import { normalisedCards } from './gates/common.ts';
import { assembleCatalogues } from './catalogues.ts';
import type { BuiltCatalogues } from './catalogues.ts';
import { emitCatalogue } from './emit.ts';
import { validateCards } from './validate.ts';

export type {
  AssembledCatalogues,
  BuiltCatalogues,
  CatalogueName,
  CatalogueOutput,
} from './catalogues.ts';

// One validated, normalised build feeds both the generated TypeScript and the
// interaction graph. Findings are reported but never suppress the entries, so
// graph inspection works on the same entries a clean generation would emit.
export function buildCatalogues(
  cards: ParsedCardSet,
  options?: ValidationOptions,
): BuiltCatalogues {
  // Generation always leaves retired keyword findings to validate mode. C7
  // stays on unless a caller passes an explicit options object.
  const settings: ValidationOptions = {
    topicOverlap: true,
    ...options,
    retiredKeywordFindings: false,
  };
  const findings = validateCards(normalisedCards(cards), settings);
  const assembled = assembleCatalogues(cards);
  return {
    // A warning never blocks generation; only an error does (plan §6, D3).
    ok: findings.every((entry) => (entry.level ?? 'error') !== 'error'),
    findings,
    ...assembled,
  };
}

export function generateContent(
  cards: ParsedCardSet,
  options?: ValidationOptions,
): GenerationResult {
  const build = buildCatalogues(cards, options);
  if (!build.ok) return { ok: false, findings: build.findings, files: [] };
  const files: GeneratedFile[] = build.outputs.map((output) => ({
    path: output.path,
    text: emitCatalogue({
      name: output.name,
      typeName: output.typeName,
      importPath: output.importPath,
      entries: build.catalogues[output.name],
    }),
  }));
  return { ok: true, findings: [], files };
}
