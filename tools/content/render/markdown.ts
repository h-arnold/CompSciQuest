// Markdown primitives for the quest renderer (quests.md §8, plan §5.10).
// Headings carry the node ID so anchors survive prose edits.

import type { ReferenceSlot } from './index.ts';

// One label per ref slot; typing by ReferenceSlot makes the compiler reject a
// slot added to REF_SLOTS without a label here.
const SLOT_LABELS: Readonly<Record<ReferenceSlot, string>> = {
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
  return `${'#'.repeat(level)} ${label} (${id})`;
}

export function traceLine(
  room: string,
  roomId: string,
  narrativePoint: string,
  outline: string,
): string {
  return `Room: ${room} (${roomId}) · Narrative point: ${narrativePoint} · Outline: ${outline}`;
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
