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

export function heading(level: number, label: string, id: string): string {
  // A label that already is the ID (a nameless puzzle or hint) would print
  // the ID twice, so the suffix is suppressed (F8).
  return label === id
    ? `${'#'.repeat(level)} ${label}`
    : `${'#'.repeat(level)} ${label} (${id})`;
}

// A block heading carries no ID: entry state, exit state and the per-kind
// sub-headings are structural labels, not addressable artefacts.
export function plainHeading(level: number, label: string): string {
  return `${'#'.repeat(level)} ${label}`;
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

// First-appearance reduction (quests.md §8, plan §5.10): the registry remembers
// the first heading text per artefact ID, so a later appearance can point at it
// by anchor. A slice render never registers or reduces.
export interface DedupeRegistry {
  // Returns the first heading text when this ID was already seen.
  visit(id: string, headingText: string): string | undefined;
}

export function createDedupeRegistry(): DedupeRegistry {
  const seen = new Map<string, string>();
  return {
    visit(id, headingText) {
      const first = seen.get(id);
      if (first === undefined) seen.set(id, headingText);
      return first;
    },
  };
}

export function seenEarlierLine(firstHeadingText: string): string {
  return `Seen earlier under [${firstHeadingText}](#${anchorOf(firstHeadingText)})`;
}
