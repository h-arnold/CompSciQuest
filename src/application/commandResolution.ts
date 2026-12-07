// Default phase-1 composition: Tokenizer → Parser → NameResolver → Command.
// The parser exposes tokens; this module groups them into content names and
// skips only grammatical prepositions before resolving canonical IDs.
import type { ContentBundle } from '../content/ContentBundle';
import { DIRECTIONS } from '../core/commands/CommandTable';
import type { Command } from '../core/commands/Command';
import { createNameResolver } from '../core/commands/NameResolver';
import { parse } from '../core/commands/Parser';
import { LEADING_ARTICLES } from '../core/displayNames';
import type { GameState } from '../core/GameState';
import { conversationOf } from '../core/npcs/ConversationFlow';
import type { Direction } from '../types/domain';

// Both the full name and the shortcut are aliases of `go` (§5.2), so both map
// to the canonical Direction name held in the table.
const DIRECTION_BY_TOKEN: ReadonlyMap<string, string> = new Map(
  DIRECTIONS.flatMap(
    (direction) =>
      [
        [direction.name, direction.name],
        [direction.shortcut, direction.name],
      ] as const,
  ),
);

const USE_PREPOSITIONS: ReadonlySet<string> = new Set(['on', 'with', 'using']);
const PUT_PREPOSITIONS: ReadonlySet<string> = new Set(['in', 'into', 'on']);
const UNLOCK_PREPOSITIONS: ReadonlySet<string> = new Set(['with', 'using']);
const LOOK_IN_PREPOSITIONS: ReadonlySet<string> = new Set([
  'in',
  'inside',
  'into',
]);

// The natural `unlock <target>` attempt names only the lock. Teach the
// documented item-first form in voice rather than ending on a parser refusal
// (application-and-ui.md §5.1/§5.2; areas.md N5).
const UNLOCK_NUDGE = 'That lock wants a key in hand. Try the key first.';

// Authored IDs use hyphens between words; the tokenizer spells them with
// spaces. Compare a typed phrase against IDs under the same spelling.
function idAsTyped(id: string): string {
  return id.replaceAll('-', ' ');
}

// A leading article is a display form, not part of an addressed actor alias.
// Only the talk-to seam drops it there, and `use` drops one per noun phrase;
// every other verb keeps the typed phrase verbatim (application-and-ui.md
// §5.2/§5.3, npcs.md §3).
function addressedActorTokens(
  verb: string,
  tokens: readonly string[],
): readonly string[] {
  const first = tokens[0];
  return verb === 'talk-to' &&
    first !== undefined &&
    LEADING_ARTICLES.has(first)
    ? tokens.slice(1)
    : tokens;
}

// A leading article is a display form, not part of a content name. The `use`
// verb drops one leading article per noun phrase before name resolution,
// matching the talk-to seam (application-and-ui.md §5.2; npcs.md §3).
function withoutLeadingArticle(tokens: readonly string[]): readonly string[] {
  const first = tokens[0];
  return first !== undefined && LEADING_ARTICLES.has(first)
    ? tokens.slice(1)
    : tokens;
}

// Only puzzle and hint sequence IDs address a ladder explicitly (hints.md §3).
// A name that resolves to an item or scenery ID is not a ladder target, so it
// stays unrecognised and the hint falls through to context selection.
function hintTargetId(
  phrase: string,
  bundle: ContentBundle,
  resolve: (phrase: string) => string | undefined,
): string | undefined {
  const isLadderId = (id: string): boolean =>
    bundle.hints.getById(id) !== undefined ||
    bundle.puzzles.getById(id) !== undefined;
  const resolved = resolve(phrase);
  if (resolved !== undefined && isLadderId(resolved)) return resolved;
  if (isLadderId(phrase)) return phrase;
  // The tokenizer turns the hyphens in an authored ID into spaces, so compare
  // the typed phrase with each declared ladder ID under the same spelling.
  for (const puzzle of bundle.puzzles.all) {
    if (idAsTyped(puzzle.id) === phrase) return puzzle.id;
  }
  for (const sequence of bundle.hints.all) {
    if (idAsTyped(sequence.id) === phrase) return sequence.id;
  }
  return undefined;
}

function directionCommand(token: string | undefined): Command | undefined {
  const name = token === undefined ? undefined : DIRECTION_BY_TOKEN.get(token);
  return name === undefined
    ? undefined
    : // DIRECTIONS is the canonical eight-value table, so its names are Directions.
      { kind: 'go', direction: name as Direction };
}

// `look in|inside|into <item>` reads as `use <item>`: looking into an item is
// using it. `look at` is the examine multiword alias, so it never reaches this
// mapping. Only a resolved item maps; an actor, scenery or unknown phrase keeps
// the plain look (application-and-ui.md §5.2).
function lookCommand(
  tokens: readonly string[],
  resolve: (phrase: string) => string | undefined,
  bundle: ContentBundle,
): Command {
  const first = tokens[0];
  if (first !== undefined && LOOK_IN_PREPOSITIONS.has(first)) {
    const remainder = withoutLeadingArticle(tokens.slice(1));
    if (remainder.length > 0) {
      const id = resolve(remainder.join(' '));
      if (id !== undefined && bundle.items.getById(id) !== undefined) {
        return { kind: 'use', itemId: id };
      }
    }
  }
  return { kind: 'look' };
}

function noArgumentCommand(kind: string): Command | undefined {
  const commands: Readonly<Record<string, Command>> = {
    look: { kind: 'look' },
    inventory: { kind: 'inventory' },
    score: { kind: 'score' },
    help: { kind: 'help' },
    bye: { kind: 'bye' },
  };
  return commands[kind];
}

function singleIdCommand(kind: string, id: string): Command | undefined {
  switch (kind) {
    case 'take': {
      return { kind: 'take', itemId: id };
    }
    case 'drop': {
      return { kind: 'drop', itemId: id };
    }
    case 'examine': {
      return { kind: 'examine', targetId: id };
    }
    case 'open': {
      return { kind: 'open', targetId: id };
    }
    case 'close': {
      return { kind: 'close', targetId: id };
    }
    default: {
      return undefined;
    }
  }
}

function splitAt(
  tokens: readonly string[],
  prepositions: ReadonlySet<string>,
): readonly [readonly string[], readonly string[]] | undefined {
  const index = tokens.findIndex((token) => prepositions.has(token));
  return index === -1
    ? undefined
    : [tokens.slice(0, index), tokens.slice(index + 1)];
}

function resolvePair(
  tokens: readonly string[],
  resolve: (phrase: string) => string | undefined,
): readonly [string, string] | undefined {
  for (let split = tokens.length - 1; split > 0; split -= 1) {
    const first = resolve(tokens.slice(0, split).join(' '));
    if (first === undefined) continue;
    const second = resolve(tokens.slice(split).join(' '));
    if (second !== undefined) return [first, second];
  }
  return undefined;
}

function actorAndRemainder(
  tokens: readonly string[],
  resolve: (phrase: string) => string | undefined,
  bundle: ContentBundle,
): readonly [string, readonly string[]] | undefined {
  for (let split = tokens.length - 1; split > 0; split -= 1) {
    const actorId = resolve(tokens.slice(0, split).join(' '));
    if (actorId !== undefined && bundle.actors.getById(actorId) !== undefined) {
      return [actorId, tokens.slice(split)];
    }
  }
  return undefined;
}

// `give <item> to <npc>` and `show <item> to <npc>` are the item first forms of
// the canonical actor first commands (application-and-ui.md §5.2). Both orders
// resolve each noun phrase with the same resolver and yield the same shape.
function itemFirstGiveShow(
  tokens: readonly string[],
  resolve: (phrase: string) => string | undefined,
  bundle: ContentBundle,
): readonly [string, string] | undefined {
  const pivot = tokens.indexOf('to');
  if (pivot <= 0 || pivot === tokens.length - 1) return undefined;
  const itemId = resolve(tokens.slice(0, pivot).join(' '));
  const actorId = resolve(tokens.slice(pivot + 1).join(' '));
  if (itemId === undefined || actorId === undefined) return undefined;
  return bundle.actors.getById(actorId) === undefined
    ? undefined
    : [actorId, itemId];
}

function conversationCommand(
  kind: 'give' | 'show',
  tokens: readonly string[],
  resolve: (phrase: string) => string | undefined,
  bundle: ContentBundle,
  unknown: () => Command,
): Command {
  const itemFirst = itemFirstGiveShow(tokens, resolve, bundle);
  if (itemFirst !== undefined) {
    return { kind, actorId: itemFirst[0], itemId: itemFirst[1] };
  }
  const parts = actorAndRemainder(tokens, resolve, bundle);
  if (parts === undefined) return unknown();
  const [actorId, remainder] = parts;
  const itemId = resolve(remainder.join(' '));
  // An unresolved item still names an actor. Keep the actor so the handler can
  // give the canonical out-of-room absence line (WR4-C1-FIX).
  return itemId === undefined
    ? { kind: 'unseen-actor', actorId }
    : { kind, actorId, itemId };
}

function useCommand(
  tokens: readonly string[],
  resolve: (phrase: string) => string | undefined,
  bundle: ContentBundle,
  unknown: () => Command,
): Command {
  const stripped = withoutLeadingArticle(tokens);
  const separated = splitAt(stripped, USE_PREPOSITIONS);
  if (separated !== undefined) {
    const [itemTokens, targetTokens] = separated;
    const itemId = resolve(itemTokens.join(' '));
    const targetId = resolve(withoutLeadingArticle(targetTokens).join(' '));
    return itemId === undefined || targetId === undefined
      ? unknown()
      : { kind: 'use', itemId, targetId };
  }
  const whole = resolve(stripped.join(' '));
  // §5.2: a whole noun phrase naming one visible item is the used item, before
  // the pair split. An actor or scenery name does not win, so `use dot` keeps
  // its actor reading and the item-on-target pair below keeps working.
  if (whole !== undefined && bundle.items.getById(whole) !== undefined) {
    return { kind: 'use', itemId: whole };
  }
  const pair = resolvePair(stripped, resolve);
  if (pair !== undefined) {
    return { kind: 'use', itemId: pair[0], targetId: pair[1] };
  }
  return whole === undefined ? unknown() : { kind: 'use', itemId: whole };
}

function putCommand(
  tokens: readonly string[],
  resolve: (phrase: string) => string | undefined,
  unknown: () => Command,
): Command {
  const separated = splitAt(tokens, PUT_PREPOSITIONS);
  // With a preposition the item comes first; in the bare form both names may
  // be multi-word, so split on resolvable halves instead of the last token
  // (application-and-ui.md §5.1).
  const pair =
    separated === undefined
      ? resolvePair(tokens, resolve)
      : resolveTokenPair(separated, resolve);
  return pair === undefined
    ? unknown()
    : { kind: 'put', itemId: pair[0], targetId: pair[1] };
}

function resolveTokenPair(
  pair: readonly [readonly string[], readonly string[]],
  resolve: (phrase: string) => string | undefined,
): readonly [string, string] | undefined {
  const itemId = resolve(pair[0].join(' '));
  const targetId = resolve(pair[1].join(' '));
  return itemId === undefined || targetId === undefined
    ? undefined
    : [itemId, targetId];
}

function unlockCommand(
  tokens: readonly string[],
  resolve: (phrase: string) => string | undefined,
  unknown: (reply?: string) => Command,
): Command {
  const separated = splitAt(tokens, UNLOCK_PREPOSITIONS);
  // With a preposition the item comes first; in the bare form both names may
  // be multi-word, so split on resolvable halves instead of the last token.
  const pair =
    separated === undefined
      ? resolvePair(tokens, resolve)
      : resolveTokenPair(separated, resolve);
  if (pair !== undefined) {
    return { kind: 'unlock', itemId: pair[0], targetId: pair[1] };
  }
  // Only the bare form with exactly one resolvable visible object gets the
  // in-voice nudge; a preposition, bare unlock or unresolvable phrase keeps the
  // fixed unknown reply. The name resolver returns an ID only for one visible
  // candidate, so this never guesses between several objects.
  if (
    separated === undefined &&
    tokens.length > 0 &&
    resolve(tokens.join(' ')) !== undefined
  ) {
    return unknown(UNLOCK_NUDGE);
  }
  return unknown();
}

// `talk-to`, `ask` and `tell` address an actor before an optional `about`
// clause. The tokens have already had one leading article dropped. The subject
// after `about` is ignored: topic selection stays on the numbered menu
// (npcs.md §3). Only a resolved actor ID yields talk-to; an item or scenery ID
// stays unknown rather than becoming a silent no-op.
function talkToCommand(
  tokens: readonly string[],
  resolve: (phrase: string) => string | undefined,
  bundle: ContentBundle,
  unknown: () => Command,
): Command {
  const aboutIndex = tokens.indexOf('about');
  const actorTokens = aboutIndex === -1 ? tokens : tokens.slice(0, aboutIndex);
  const id = resolve(actorTokens.join(' '));
  return id === undefined || bundle.actors.getById(id) === undefined
    ? unknown()
    : { kind: 'talk-to', actorId: id };
}

function targetedCommand(
  verb: string,
  tokens: readonly string[],
  resolve: (phrase: string) => string | undefined,
  bundle: ContentBundle,
  unknown: () => Command,
): Command {
  switch (verb) {
    case 'talk-to': {
      return talkToCommand(tokens, resolve, bundle, unknown);
    }
    case 'give':
    case 'show': {
      return conversationCommand(verb, tokens, resolve, bundle, unknown);
    }
    case 'use': {
      return useCommand(tokens, resolve, bundle, unknown);
    }
    case 'put': {
      return putCommand(tokens, resolve, unknown);
    }
    case 'unlock': {
      return unlockCommand(tokens, resolve, unknown);
    }
    default: {
      const id = resolve(tokens.join(' '));
      return id === undefined
        ? unknown()
        : (singleIdCommand(verb, id) ?? unknown());
    }
  }
}

// Shared comparison of option text (combat.md §4): only the outer whitespace
// is ignored; case is folded and internal punctuation/spacing is preserved.
function normaliseOptionText(value: string): string {
  return value.trim().toLocaleLowerCase('en-GB');
}

// The token shape of a bare number (combat.md §4): digits only. Shared by the
// numeric answer seam, the conversation panel seam and the exact-text seam so
// they cannot drift apart.
const DIGITS_ONLY = /^\d+$/u;

// A bare number is the documented bare form of `answer N` (combat.md §4),
// but only while a quiz is active; elsewhere it stays a friendly unknown. The
// number is passed through even when it is not a safe integer: it cannot name
// a displayed option, so the quiz owns the out-of-range rejection.
function bareAnswerCommand(
  verb: string,
  state: GameState,
): Command | undefined {
  if (!DIGITS_ONLY.test(verb)) return undefined;
  return state.quiz.activeQuizId === undefined
    ? undefined
    : { kind: 'answer', option: Number(verb) };
}

// A bare number outside a quiz selects the panel item while a runtime
// conversation session is open (application-and-ui.md §5). The index stays one
// based. The NPC turn selects the exact enumerated topic from the menu rather
// than matching free text.
function barePanelCommand(verb: string, state: GameState): Command | undefined {
  const bareAnswer = bareAnswerCommand(verb, state);
  if (bareAnswer !== undefined) return bareAnswer;
  const numeric = Number(verb);
  return DIGITS_ONLY.test(verb) &&
    Number.isSafeInteger(numeric) &&
    conversationOf(state) !== undefined
    ? { kind: 'select-topic', index: numeric }
    : undefined;
}

function answerCommand(
  tokens: readonly string[],
  state: GameState,
  bundle: ContentBundle,
): Command {
  const numeric = Number(tokens[0] ?? '');
  // A numeric token stays 1-based; the quiz seam converts it to a 0-based
  // option (combat.md §4).
  if (tokens.length > 0 && Number.isSafeInteger(numeric)) {
    return { kind: 'answer', option: numeric };
  }
  const quizId = state.quiz.activeQuizId;
  if (quizId === undefined) return { kind: 'answer', option: 0 };
  const questionId = state.quiz.questionIds[state.quiz.index];
  const question =
    questionId === undefined ? undefined : bundle.questions.getById(questionId);
  const phrase = normaliseOptionText(tokens.join(' '));
  const index =
    question === undefined
      ? -1
      : question.options.findIndex(
          (option) => normaliseOptionText(option) === phrase,
        );
  // Resolve to the 0-based option index, expressed as the seam's 1-based value.
  // An unmatched phrase stays inside the quiz so it gets the quiz's friendly
  // out-of-range message rather than a parser error.
  return { kind: 'answer', option: index === -1 ? 0 : index + 1 };
}

// The whole command, exactly as displayed, is also an accepted answer form
// (combat.md §4). Only a live quiz with a resolvable current question can
// match, and only against the options shown for that question; otherwise normal
// verb resolution proceeds. The seam stays 1-based, as for `answer N`.
function exactOptionAnswerCommand(
  raw: string,
  state: GameState,
  bundle: ContentBundle,
): Command | undefined {
  if (state.quiz.activeQuizId === undefined) return undefined;
  const questionId = state.quiz.questionIds[state.quiz.index];
  const question =
    questionId === undefined ? undefined : bundle.questions.getById(questionId);
  if (question === undefined) return undefined;
  const phrase = normaliseOptionText(raw);
  // A digits-only token that is a safe integer is the bare `N` answer form
  // (combat.md §4), never option text: the displayed number wins even when an
  // option's text is the same digits. An unsafe integer cannot name a
  // displayed option, so exact text still applies to it.
  if (DIGITS_ONLY.test(phrase) && Number.isSafeInteger(Number(phrase))) {
    return undefined;
  }
  const index = question.options.findIndex(
    (option) => normaliseOptionText(option) === phrase,
  );
  return index === -1 ? undefined : { kind: 'answer', option: index + 1 };
}

export function resolveGameCommand(
  raw: string,
  state: GameState,
  bundle: ContentBundle,
): Command {
  const exactOption = exactOptionAnswerCommand(raw, state, bundle);
  if (exactOption !== undefined) return exactOption;

  const parsed = parse(raw);
  const resolver = createNameResolver();
  const tokens = addressedActorTokens(parsed.verb, parsed.nounPhrases);
  const resolve = (phrase: string): string | undefined =>
    resolver.resolve(phrase, state, bundle);
  if (parsed.verb === 'look') return lookCommand(tokens, resolve, bundle);
  const unknown = (reply?: string): Command =>
    reply === undefined
      ? { kind: 'unknown', raw }
      : { kind: 'unknown', raw, reply };

  const simple = noArgumentCommand(parsed.verb);
  if (simple !== undefined) return simple;
  if (parsed.verb === 'go') {
    return directionCommand(tokens[0]) ?? unknown();
  }
  if (parsed.verb === 'answer') return answerCommand(tokens, state, bundle);
  if (tokens.length === 0) {
    const barePanel = barePanelCommand(parsed.verb, state);
    if (barePanel !== undefined) return barePanel;
  }
  if (parsed.verb === 'hint') {
    if (tokens.length === 0) return { kind: 'hint' };
    const phrase = tokens.join(' ');
    const targetId = hintTargetId(phrase, bundle, resolve);
    // An unrecognised phrase acts as a bare hint and runs the context order
    // (hints.md §3); it is never a parser error.
    return targetId === undefined
      ? { kind: 'hint' }
      : { kind: 'hint', targetId };
  }
  return targetedCommand(parsed.verb, tokens, resolve, bundle, unknown);
}
