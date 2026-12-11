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

function wrapWords(
  words: readonly string[],
  prefix: string,
  width: number,
): readonly string[] {
  const indent = ' '.repeat(prefix.length);
  const lines: string[] = [];
  let current = prefix;
  let hasWord = false;
  for (const word of words) {
    if (!hasWord) {
      current += word;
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
  if (text.trim().length === 0) return [];
  const lines: string[] = [];
  for (const rawLine of text.split('\n')) {
    const trimmed = rawLine.trim();
    if (trimmed.length === 0) {
      lines.push('');
      continue;
    }
    const prefix = LIST_PREFIX.exec(trimmed)?.[1] ?? '';
    const content =
      prefix.length === 0 ? trimmed : trimmed.slice(prefix.length).trim();
    const words = content.split(/\s+/u).filter((word) => word.length > 0);
    lines.push(...wrapWords(words, prefix, width));
  }
  return lines;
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
