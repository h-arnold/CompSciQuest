// Shared display naming for engine-generated lines and conversation chrome
// (application-and-ui.md §5.3). Pure naming only: command
// resolution still uses lowercase aliases and IDs are never a display source.
import type { ActorDefinition } from '../content/ActorDefinition';

export const LEADING_ARTICLES: ReadonlySet<string> = new Set([
  'the',
  'a',
  'an',
]);

// A word written entirely in block capitals is already a display form; keep it
// verbatim rather than applying title casing.
function isBlockCapitals(word: string): boolean {
  return /[A-Z]/u.test(word) && !/[a-z]/u.test(word);
}

// Best-effort proper casing of an alias: capitalise every word initial, keep a
// leading lowercase article (the, a, an) as authored and preserve a word already
// in block capitals. Other characters stay as authored. A form the rule cannot
// derive (for example the acronym AI) must be authored instead.
function properCase(alias: string): string {
  const trimmed = alias.trim();
  if (trimmed.length === 0) return alias;
  return (trimmed.match(/\S+/gu) ?? [])
    .map((word, index) => {
      if (isBlockCapitals(word)) return word;
      if (index === 0 && LEADING_ARTICLES.has(word)) return word;
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}

// The authored form is printed verbatim, including a leading `the `. An absent
// or blank form falls back to the resolved alias, never to the actor ID.
export function displayNameOf(
  actor: ActorDefinition | undefined,
  alias: string,
): string {
  const authored = actor?.displayName;
  return authored !== undefined && authored.trim().length > 0
    ? authored
    : properCase(alias);
}

// An item name is used verbatim: block capitals are a proper name and take no
// article, every other name keeps `the`. Dashes are never replaced.
export function withArticle(name: string): string {
  return isBlockCapitals(name) ? name : `the ${name}`;
}

// Sentence-opening form of withArticle: the same article rule, with the first
// character capitalised so a name can open a line verbatim.
export function withArticleSentence(name: string): string {
  const form = withArticle(name);
  return form.charAt(0).toUpperCase() + form.slice(1);
}
