// Card scenery as a content-ids artifact. Scenery is nested in its room card,
// so these rules walk it through the one sceneryEntries() helper and keep the
// scenery-specific report out of contentIds.ts.

import type {
  AliasEntry,
  AliasOwner,
} from '../../../src/core/commands/NameScoping.ts';
import type { Finding, ParsedCardSet } from '../contracts.ts';
import { asText, finding, sceneryEntries } from './common.ts';

const SCENERY_PREFIX = 'scenery-';

// A scenery ID is declared once across the whole card set. An entry without a
// canonical id (the transitional name-only card shape) has no ID to compare.
export function sceneryDuplicateFindings(
  cards: ParsedCardSet,
): readonly Finding[] {
  const scenery = sceneryEntries(cards);
  return scenery.flatMap((entry) => {
    const id = asText(entry.data['id']);
    if (id.length === 0) return [];
    return scenery.filter((other) => asText(other.data['id']) === id).length > 1
      ? [
          finding(
            entry.path,
            id,
            `Duplicate artifact ID '${id}' in rooms[].scenery`,
            'content-ids',
          ),
        ]
      : [];
  });
}

// Scenery IDs carry the scenery- prefix; the prefix rule for catalogue
// collections stays in contentIds.ts.
export function sceneryPrefixFindings(
  cards: ParsedCardSet,
): readonly Finding[] {
  return sceneryEntries(cards).flatMap((entry) => {
    const id = asText(entry.data['id']);
    return id.length > 0 && !id.startsWith(SCENERY_PREFIX)
      ? [
          finding(
            entry.path,
            id,
            `ID '${id}' must carry the ${SCENERY_PREFIX} prefix`,
            'content-ids',
          ),
        ]
      : [];
  });
}

// Declared scenery IDs: the same identity the interaction graph emits as
// scenery nodes and every declared-target set accepts.
export function declaredSceneryIds(cards: ParsedCardSet): ReadonlySet<string> {
  return new Set(
    sceneryEntries(cards)
      .map((entry) => asText(entry.data['id']))
      .filter((id) => id.length > 0),
  );
}

// An empty or whitespace-only alias can never match a typed phrase. The shape
// gate also reports it for scenery; content-ids owns the alias identity report.
// Paths are aligned with the owners so the finding names the owning room card.
const aliasNameOf = (alias: AliasEntry): string =>
  typeof alias === 'string' ? alias : alias.name;

export function sceneryBlankAliasFindings(
  owners: readonly AliasOwner[],
  paths: readonly string[],
): readonly Finding[] {
  return owners.flatMap((owner, index) =>
    owner.aliases
      .filter((alias) => aliasNameOf(alias).trim().length === 0)
      .map((alias) =>
        finding(
          paths[index] ?? '',
          owner.id,
          `Scenery alias '${aliasNameOf(alias)}' must be a non-blank name`,
          'content-ids',
        ),
      ),
  );
}
