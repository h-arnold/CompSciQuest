// One shared name matcher (parser-prose-surface.md §1). Pure: it owns
// normalisation, full and head matching and regular plural equivalence, so
// items, actors and scenery all resolve through one rule. It knows nothing
// about rooms, visibility or content: callers pass the candidates.
import { LEADING_ARTICLES } from '../displayNames.ts';

export type NameKind = 'object' | 'scenery';

// One owner and every name or alias it declares. An owner with several forms is
// one candidate, never several, so it cannot make itself ambiguous.
export interface NameCandidate {
  readonly id: string;
  readonly kind: NameKind;
  readonly names: readonly string[];
}

type MatchStrength =
  'exact-full' | 'exact-head' | 'plural-full' | 'plural-head';

// Strongest first; only the final word takes part in plural equivalence.
const STRENGTHS: readonly MatchStrength[] = [
  'exact-full',
  'exact-head',
  'plural-full',
  'plural-head',
];

// The eight phases in precedence order. The table is the rule, not a
// [strength, kind] tuple: a phase decides on its own, and an ambiguous phase
// never falls through to a weaker one.
const PHASES: readonly (readonly [NameKind, MatchStrength])[] = [
  ['object', 'exact-full'],
  ['scenery', 'exact-full'],
  ['scenery', 'exact-head'],
  ['object', 'exact-head'],
  ['object', 'plural-full'],
  ['scenery', 'plural-full'],
  ['scenery', 'plural-head'],
  ['object', 'plural-head'],
];

function normalise(phrase: string): string {
  return phrase.trim().toLowerCase().replaceAll(/\s+/gu, ' ');
}

function wordsOf(phrase: string): readonly string[] {
  const normalised = normalise(phrase);
  return normalised.length === 0 ? [] : normalised.split(' ');
}

// One leading article is a display form, never part of a name
// (parser-prose-surface.md §2). The phrase is trimmed and lowercased first, so
// both typed token phrases and authored names are accepted; at most one
// article token is dropped, so a doubled article never strips twice.
export function stripLeadingArticle(phrase: string): string {
  const words = wordsOf(phrase);
  const first = words[0];
  return first !== undefined && LEADING_ARTICLES.has(first)
    ? words.slice(1).join(' ')
    : words.join(' ');
}

// An article-led name is a defect under policy A (parser-prose-surface.md §2):
// the command seam strips one article, so the name can never match as written.
export function hasLeadingArticle(phrase: string): boolean {
  const first = wordsOf(phrase)[0];
  return first !== undefined && LEADING_ARTICLES.has(first);
}

// Regular English plural of one word, best effort and dictionary-free. A final
// y after a consonant becomes ies; s, x, z, ch and sh take es; every other word
// takes s. The vowel+y case (key/keys) follows English and keeps a pluralised
// alias resolvable from its singular.
function pluralOf(word: string): string {
  if (/[^aeiou]y$/u.test(word)) return `${word.slice(0, -1)}ies`;
  if (/(?:s|x|z|ch|sh)$/u.test(word)) return `${word}es`;
  return `${word}s`;
}

// Equivalence is symmetric and only the final word of a name is compared this
// way. An over-match such as len/lens is accepted: it can only create
// ambiguity, and the resolver never guesses.
function isPluralEquivalent(left: string, right: string): boolean {
  return left === right || pluralOf(left) === right || pluralOf(right) === left;
}

// Full-name equivalence for alias identity (parser-prose-surface.md §7): both
// names are normalised, one leading article is stripped from each, and only the
// final word is compared by regular plural. A different word count or an
// earlier-word difference is never equivalent, so head-noun overlap such as
// board/recovery board is excluded. The relation is symmetric.
export function isEquivalentName(left: string, right: string): boolean {
  const leftWords = wordsOf(stripLeadingArticle(left));
  const rightWords = wordsOf(stripLeadingArticle(right));
  if (leftWords.length === 0 || leftWords.length !== rightWords.length) {
    return false;
  }
  const leftLast = leftWords.at(-1);
  const rightLast = rightWords.at(-1);
  return leftLast === undefined || rightLast === undefined
    ? false
    : leftWords
        .slice(0, -1)
        .every((word, index) => word === rightWords[index]) &&
        isPluralEquivalent(leftLast, rightLast);
}

// The strongest way one name matches the typed words, if it matches at all.
function strongestMatch(
  typed: readonly string[],
  name: readonly string[],
): MatchStrength | undefined {
  const typedLast = typed.at(-1);
  const nameLast = name.at(-1);
  if (typedLast === undefined || nameLast === undefined) return undefined;

  const isSameLength = typed.length === name.length;
  if (isSameLength && typed.every((word, index) => word === name[index])) {
    return 'exact-full';
  }
  if (typedLast === nameLast && typed.length === 1) return 'exact-head';

  const isPlural = isPluralEquivalent(typedLast, nameLast);
  if (
    isSameLength &&
    isPlural &&
    typed.slice(0, -1).every((word, index) => word === name[index])
  ) {
    return 'plural-full';
  }
  if (isPlural && typed.length === 1) return 'plural-head';
  return undefined;
}

// A candidate matches at its strongest name only.
function strongestMatchOf(
  typed: readonly string[],
  names: readonly string[],
): MatchStrength | undefined {
  let best: MatchStrength | undefined;
  for (const name of names) {
    const match = strongestMatch(typed, wordsOf(name));
    if (match === undefined) continue;
    if (
      best === undefined ||
      STRENGTHS.indexOf(match) < STRENGTHS.indexOf(best)
    )
      best = match;
  }
  return best;
}

function phaseOf(kind: NameKind, strength: MatchStrength): number {
  const phase = PHASES.findIndex(
    ([phaseKind, phaseStrength]) =>
      phaseKind === kind && phaseStrength === strength,
  );
  // The table covers every kind and strength pair; a miss is a code error.
  if (phase === -1) throw new Error(`No phase for ${kind} ${strength}.`);
  return phase;
}

// The three outcomes the scoped resolver needs: no owner matches, the
// strongest matching phase holds more than one, or exactly one winner.
export type NameResolution =
  | { readonly kind: 'none' }
  | { readonly kind: 'ambiguous' }
  | { readonly kind: 'winner'; readonly id: string };

// Resolve a typed phrase against one candidate list through the PHASES table.
// An ambiguous strongest phase is reported as such, never replaced by a weaker
// one, so a caller can stop instead of falling through.
export function resolveNameDetailed(
  phrase: string,
  candidates: readonly NameCandidate[],
): NameResolution {
  const typed = wordsOf(phrase);
  if (typed.length === 0) return { kind: 'none' };

  let bestPhase = Infinity;
  let winner: string | undefined;
  let isAmbiguous = false;

  for (const candidate of candidates) {
    const strength = strongestMatchOf(typed, candidate.names);
    if (strength === undefined) continue;
    const phase = phaseOf(candidate.kind, strength);
    if (phase < bestPhase) {
      bestPhase = phase;
      winner = candidate.id;
      isAmbiguous = false;
    } else if (phase === bestPhase) {
      isAmbiguous = true;
    }
  }

  if (isAmbiguous) return { kind: 'ambiguous' };
  return winner === undefined
    ? { kind: 'none' }
    : { kind: 'winner', id: winner };
}

// Resolve a typed phrase to the unique winning owner ID, or undefined when no
// owner matches or the strongest matching phase holds more than one. Thin
// wrapper so the phase table is written once in resolveNameDetailed.
export function resolveName(
  phrase: string,
  candidates: readonly NameCandidate[],
): string | undefined {
  const resolution = resolveNameDetailed(phrase, candidates);
  return resolution.kind === 'winner' ? resolution.id : undefined;
}
