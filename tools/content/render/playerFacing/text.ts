// Player-facing prose resolution for the quest renderer (quests.md §8
// `Player-facing mode`, `Text resolution` and `Guard rule`). One no-ID name
// rule, one closed-world resolution and one room-change tracker, so every
// scene block reads the card set the same way.

import { asText } from '../../gates/common.ts';
import { slotLabel } from '../artefacts/labels.ts';
import type { Atom } from '../facts.ts';
import {
  kindOf,
  referenceMap,
  type ReferenceSlot,
  type RenderIndex,
} from '../index.ts';
import { blockLabel, wrapProse } from '../markdown.ts';
import {
  resolveConditionedText,
  resolveRoomDescription,
  type TextResolution,
} from '../roomProse.ts';
import { substituteMarkerNames } from '../variants.ts';

// The player sees a display name or nothing: an absent entry and an ID-shaped
// label both mean no name, and nothing ever substitutes an ID.
export function visibleName(
  index: RenderIndex,
  slot: ReferenceSlot,
  id: string,
): string | undefined {
  const entry = referenceMap(index, slot).get(id);
  if (entry === undefined) return undefined;
  const label = slotLabel(slot, id, entry);
  return label === id ? undefined : label;
}

// A row target resolves through the slot that owns it, because a use row can
// name an item or a scenery entry.
export function nameOfId(index: RenderIndex, id: string): string | undefined {
  const slot = kindOf(index, id);
  return slot === undefined ? undefined : visibleName(index, slot, id);
}

export function rawProseLines(
  index: RenderIndex,
  text: string,
): readonly string[] {
  const substituted = substituteMarkerNames(index, text);
  return substituted.trim().length === 0 ? [] : wrapProse(substituted);
}

// One conditioned value resolved closed world against the arriving facts, then
// wrapped: the room rule extended to every field the mode prints.
export function resolvedTextLines(
  index: RenderIndex,
  value: unknown,
  atoms: ReadonlyMap<string, Atom>,
): readonly string[] {
  return rawProseLines(index, resolveConditionedText(value, atoms).text);
}

// One actor-state description under the owning actor's display name. A missing
// state description or a nameless owner still prints whatever prose exists,
// and never an ID.
export function actorStateBlock(
  index: RenderIndex,
  actorId: string | undefined,
  stateId: string,
): readonly string[] {
  const description = asText(index.actorStates.get(stateId)?.data['stateDesc']);
  if (description.trim().length === 0) return [];
  const name =
    actorId === undefined ? undefined : visibleName(index, 'actors', actorId);
  return [
    ...(name === undefined ? [] : [blockLabel(name), '']),
    ...rawProseLines(index, description),
  ];
}

// The scene's only diagnostic line, with no condition syntax and no IDs.
export function arrivingClueLine(
  index: RenderIndex,
  roomId: string,
  resolution: TextResolution,
): string {
  const name = visibleName(index, 'rooms', roomId);
  const prefix =
    name === undefined ? 'Arriving state: ' : `Arriving state: ${name}. `;
  switch (resolution.kind) {
    case 'plain': {
      return `${prefix}Room text: plain.`;
    }
    case 'default': {
      return `${prefix}Room text: default.`;
    }
    case 'variant': {
      return `${prefix}Room text ${String(resolution.index)} of ${String(resolution.total)}.`;
    }
    case 'none': {
      return `${prefix}Room text: none.`;
    }
  }
}

// The arriving room's prose is the scene's running text: each source advances
// the atoms and prints the new prose only when it differs from everything the
// scene already printed.
export interface RoomTracker {
  atoms: ReadonlyMap<string, Atom>;
  text: string;
  readonly printed: Set<string>;
}

export function advanceRoomProse(
  index: RenderIndex,
  roomId: string,
  tracker: RoomTracker,
  nextAtoms: ReadonlyMap<string, Atom>,
): readonly string[] {
  const text = resolveRoomDescription(
    index.rooms.get(roomId)?.data ?? {},
    nextAtoms,
  );
  const isNew =
    text.trim().length > 0 &&
    text !== tracker.text &&
    !tracker.printed.has(text);
  const lines = isNew ? ['', ...rawProseLines(index, text)] : [];
  if (isNew) {
    tracker.text = text;
    tracker.printed.add(text);
  }
  tracker.atoms = nextAtoms;
  return lines;
}
