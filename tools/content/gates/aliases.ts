// Alias identity gate copy. The rule has one owner in NameScoping.ts; this
// file only feeds it the adapted aliases from bundleOf(cards) and attributes
// each problem to the declaring card, exactly as the boot mirror does with the
// runtime bundle.

import { hasLeadingArticle } from '../../../src/core/commands/NameMatching.ts';
import { scopedAliasProblems } from '../../../src/core/commands/NameScoping.ts';
import { aliasOwners } from '../../../src/content/validateContent.ts';
import type { Finding, ParsedCardSet } from '../contracts.ts';
import { bundleOf } from '../adapt.ts';
import {
  asText,
  collection,
  finding,
  pathOfOwner,
  type CardEntry,
} from './common.ts';
import { sceneryBlankAliasFindings } from './scenery.ts';

// Policy A (parser-prose-surface.md §2/§7): the command seam strips one leading
// article, so an article-led item name can never match as written. Alias
// article findings come from the shared scope-aware rule in NameScoping.
function itemNameArticleFindings(
  itemOwners: readonly CardEntry[],
): readonly Finding[] {
  return itemOwners.flatMap((item) => {
    const name = asText(item.data['name']);
    return hasLeadingArticle(name)
      ? [
          finding(
            item.path,
            item.entry,
            `Item name '${name}' must not begin with an article`,
            'content-ids',
          ),
        ]
      : [];
  });
}

export function aliasFindings(cards: ParsedCardSet): readonly Finding[] {
  const bundle = bundleOf(cards);
  const roomIds = new Set(bundle.rooms.all.map((room) => room.id));
  // The owner list has one home in validateContent.ts, shared with boot.
  const owners = aliasOwners(bundle);
  // Paths are attribution only, aligned with the owner list by index: items,
  // actors, then room scenery in declaration order.
  const paths = [
    ...bundle.items.all.map((entry) => pathOfOwner(cards, 'items', entry.id)),
    ...bundle.actors.all.map((entry) => pathOfOwner(cards, 'actors', entry.id)),
    ...bundle.rooms.all.flatMap((room) =>
      (room.scenery ?? []).map((entry) =>
        pathOfOwner(cards, 'rooms', entry.id),
      ),
    ),
  ];
  const sceneryStart = bundle.items.all.length + bundle.actors.all.length;
  return [
    ...itemNameArticleFindings(collection(cards, 'items')),
    ...sceneryBlankAliasFindings(
      owners.slice(sceneryStart),
      paths.slice(sceneryStart),
    ),
    ...scopedAliasProblems(owners, roomIds).map((problem) =>
      finding(
        paths[problem.ownerIndex] ?? '',
        problem.name,
        problem.message,
        'content-ids',
        problem.level,
      ),
    ),
  ];
}
