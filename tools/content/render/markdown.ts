// Markdown primitives for the quest renderer (quests.md §8, plan §5.10).
// Headings carry the node ID so anchors survive prose edits.

import type { ReferenceSlot } from './index.ts';

// One label per ref slot; typing by ReferenceSlot makes the compiler reject a
// slot added to REF_SLOTS without a label here.
export const SLOT_LABELS: Readonly<Record<ReferenceSlot, string>> = {
  rooms: 'Rooms',
  items: 'Items',
  scenery: 'Scenery',
  actors: 'Actors',
  actorStates: 'ActorStates',
  topics: 'Topics',
  nodes: 'Nodes',
  puzzles: 'Puzzles',
  quizzes: 'Quizzes',
  hazards: 'Hazards',
  hints: 'Hints',
};

// The text after the hashes: a label that already is the ID (a nameless
// puzzle or hint) would print the ID twice, so the suffix is suppressed
// (F8). Dedupe anchors derive from this same text, so a pointer always
// targets the heading a reader sees.
export function headingText(label: string, id: string): string {
  return label === id ? label : `${label} (${id})`;
}

export function heading(level: number, label: string, id: string): string {
  return `${'#'.repeat(level)} ${headingText(label, id)}`;
}

// A block or slot title carries no ID: entry state, actions, exit state and
// the per-kind sub-labels are structural labels, not outline nodes, so they
// print as bold lead-ins and never as headings. Keeping them out of the
// heading hierarchy leaves heading levels 1 to 4 meaning quest, group,
// chain and step only.
export function blockLabel(label: string): string {
  return `**${label}**`;
}

// A nested entry under an artefact heading is not a heading. CommonMark parses
// at most six levels, so the entry prints as a bold label that still carries
// its ID, keeping the text visible instead of a literal `#######` line.
export function boldLabel(label: string, id: string, suffix = ''): string {
  return label === id
    ? `**${label}${suffix}**`
    : `**${label} (${id})${suffix}**`;
}

// The trace line's room segment prints only when a room is named: steps and
// chains always inherit one, a group prints one only when it authors `room:`.
export function traceLine(
  room: string,
  roomId: string | undefined,
  narrativePoint: string,
  outline: string,
): string {
  const roomSegment =
    roomId === undefined ? '' : `Room: ${room} (${roomId}) · `;
  return `${roomSegment}Narrative point: ${narrativePoint} · Outline: ${outline}`;
}

// One refs slot line in quests.md §6 slot order; an empty slot prints nothing.
export function referenceLine(
  slot: ReferenceSlot,
  ids: readonly string[],
): string | undefined {
  return ids.length === 0
    ? undefined
    : `${SLOT_LABELS[slot]}: ${ids.join(', ')}`;
}

// GitHub-style heading anchor: lower-case, punctuation dropped, spaces to
// hyphens. Kept beside the heading builder so dedupe pointers share one rule.
export function anchorOf(headingText: string): string {
  return headingText
    .toLowerCase()
    .replaceAll(/[^\p{L}\p{N} -]/gu, '')
    .replaceAll(' ', '-');
}

// --- Prose wrapping --------------------------------------------------------

// A bullet or numbered list marker at the start of a prose line: wrapped
// continuation lines align under the text after the marker.
const LIST_PREFIX = /^([-*+]\s+|\d+[.)]\s+)/u;

// Greedy fill of one prose line. The first word is fitted like every other: it
// joins the prefix only when the result stays within the width. Under
// `reflow` it moves to a continuation line when it would overflow the width
// with the prefix; under `overflow` it stays on the first line unsplit.
// Continuation lines start with `indent`, before the remainder of the line.
function wrapWords(
  words: readonly string[],
  prefix: string,
  width: number,
  overhang: 'overflow' | 'reflow',
  indent: string = ' '.repeat(prefix.length),
): readonly string[] {
  const lines: string[] = [];
  let current = prefix;
  let hasWord = false;
  for (const word of words) {
    if (!hasWord) {
      if (overhang === 'reflow' && prefix.length + word.length > width) {
        lines.push(prefix.trimEnd());
        current = indent + word;
      } else {
        current += word;
      }
      hasWord = true;
      continue;
    }
    if (current.length + 1 + word.length <= width) {
      current += ` ${word}`;
      continue;
    }
    lines.push(current);
    current = indent + word;
  }
  if (hasWord) lines.push(current);
  return lines;
}

// Greedy word wrap for emitted prose at the given width: paragraphs and
// bullet or numbered list lines wrap independently, blank lines between
// paragraphs survive, and a token longer than the width stays unsplit on
// its own line (overflow) rather than being broken mid-token. Code-like
// lines (IDs, conditions, targeted rows) never pass through here.
export function wrapProse(
  text: string,
  width: number = 100,
): readonly string[] {
  return wrapText(text, width);
}

// The one wrapping entry point: a greedily wrapped prose line set, with an
// optional `prefix` that counts toward the first line's width. `overhang`
// chooses how the prefix pays for a line that overflows with it:
//
// - `overflow` (the default) keeps `prefix + first word` on its first line even
//   past the width, as wrapProse() always has; the word stays unsplit.
// - `reflow` moves the first word to a continuation line when it would not fit,
//   so every line obeys the width (the bold lead-in word never wraps, the prose
//   beneath it does).
//
// `indent` is the continuation-line indent; it defaults to the prefix's own
// width and is passed as two spaces for a bold lead-in.
//
// Every word, the first included, goes through the shared greedy fit rule.
function wrapText(
  text: string,
  width: number,
  prefix = '',
  overhang: 'overflow' | 'reflow' = 'overflow',
  indent?: string,
): readonly string[] {
  if (text.trim().length === 0) return [];
  const lines: string[] = [];
  for (const rawLine of text.split('\n')) {
    const trimmed = rawLine.trim();
    if (trimmed.length === 0) {
      lines.push('');
      continue;
    }
    const marker = LIST_PREFIX.exec(trimmed)?.[1] ?? '';
    const content =
      marker.length === 0 ? trimmed : trimmed.slice(marker.length).trim();
    const words = content.split(/\s+/u).filter((word) => word.length > 0);
    // The lead-in's hanging indent replaces the marker-aligned indent, so a
    // continuation line stays two spaces in rather than eleven.
    const linePrefix = prefix + marker;
    lines.push(
      ...wrapWords(
        words,
        linePrefix,
        width,
        overhang,
        indent ?? ' '.repeat(linePrefix.length),
      ),
    );
  }
  return lines;
}

// A bold lead-in word followed by prose on the same line: the word is
// code-like and never wraps, the prose beneath it wraps greedily with a
// two-space hanging indent and every line obeys the width. It is one call into
// wrapText() with the label as the prefix under `reflow`, so it shares the one
// greedy fit rule rather than repeating it.
const HANGING_INDENT = '  ';
// The verbatim bypass, for the lead-in family only: a prompt whose first line
// opens with a list marker or a strong-emphasis run prints whole after the
// lead-in, because a wrap could land that marker or `**` at a continuation
// line's start, where it changes meaning.
const LIST_OR_EMPHASIS = /^(?:[-*+]\s+|\d+[.)]\s+|\*\*)/u;

export function wrapLabelledLeadIn(
  label: string,
  prose: string,
  width: number = 100,
): readonly string[] {
  const leadIn = `${blockLabel(label)} `;
  const first = prose.split('\n').find((line) => line.trim().length > 0);
  if (first === undefined) return [];
  const trimmed = first.trim();
  // A prompt that already fits on the lead-in line prints whole, one line.
  if (leadIn.length + trimmed.length <= width) return [leadIn + trimmed];
  // A list marker or strong-emphasis run at the start prints verbatim: a wrap
  // could land that marker or `**` at a continuation line's start.
  if (LIST_OR_EMPHASIS.test(trimmed)) return [leadIn + trimmed];
  return wrapText(first, width, leadIn, 'reflow', HANGING_INDENT);
}

// --- First-appearance dedupe -----------------------------------------------

// Where an artefact first appeared: the step (or, for level-charged
// hazards, the quest or group) heading its full text lives under. The
// pointer prints only this ID and anchor, never the whole heading text.
export interface DedupeContext {
  readonly id: string;
  readonly anchor: string;
}

// First-appearance reduction (quests.md §8, plan §5.10): the registry
// remembers the first context per artefact ID, so a later appearance can
// point at it by anchor. A slice render never registers or reduces.
export interface DedupeRegistry {
  // Returns the first context when this ID was already seen.
  visit(id: string, context: DedupeContext): DedupeContext | undefined;
}

export function createDedupeRegistry(): DedupeRegistry {
  const seen = new Map<string, DedupeContext>();
  return {
    visit(id, context) {
      const first = seen.get(id);
      if (first === undefined) seen.set(id, context);
      return first;
    },
  };
}

export function seenEarlierLine(context: DedupeContext): string {
  return `*Full text under [${context.id}](#${context.anchor}).*`;
}
