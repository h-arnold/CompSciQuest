// Artefact heading labels for the quest renderer (quests.md §6, §8;
// quests-renderer plan §5.6, §5.10). One resolver per slot keeps a heading
// name consistent between the printer that expands an entry and the printer
// that embeds it again (a node's topics), and every printer is total over a
// missing or malformed catalogue entry.

import { asRecord, asText } from '../../gates/common.ts';
import { itemLabel, itemName } from '../conditions.ts';
import {
  kindOf,
  referenceMap,
  type IndexEntry,
  type ReferenceSlot,
  type RenderIndex,
} from '../index.ts';

export function textOr(value: unknown, fallback: string): string {
  const text = asText(value);
  return text.length === 0 ? fallback : text;
}

function aliasName(value: unknown): string {
  if (typeof value === 'string') return value;
  const record = asRecord(value);
  return record === undefined ? '' : asText(record['name']);
}

export function aliasNames(value: unknown): readonly string[] {
  return Array.isArray(value)
    ? value.map((entry) => aliasName(entry)).filter((name) => name.length > 0)
    : [];
}

// A topic's menu label is its prompt; the ID stays in the heading suffix.
export function topicPrompt(
  data: Readonly<Record<string, unknown>>,
  id: string,
): string {
  return textOr(data['prompt'], id);
}

export function slotLabel(
  slot: ReferenceSlot,
  id: string,
  entry: IndexEntry | undefined,
): string {
  const data = entry?.data ?? {};
  switch (slot) {
    case 'rooms': {
      return textOr(data['title'], id);
    }
    case 'items': {
      return textOr(data['name'], id);
    }
    case 'scenery': {
      return aliasNames(data['aliases'])[0] ?? id;
    }
    case 'actors': {
      return textOr(data['displayName'], aliasNames(data['aliases'])[0] ?? id);
    }
    case 'actorStates': {
      return textOr(data['stateDesc'], id);
    }
    case 'topics': {
      return topicPrompt(data, id);
    }
    case 'nodes': {
      return textOr(data['title'], id);
    }
    default: {
      return textOr(data['title'], textOr(data['name'], id));
    }
  }
}

// A target's bare display name, with no ID suffix: the room-prose change label
// is a human-facing lead-in, so it drops the ID the Actions line carries.
export function targetName(index: RenderIndex, id: string): string {
  const slot = kindOf(index, id);
  return slot === undefined || slot === 'items'
    ? itemName(index, id)
    : slotLabel(slot, id, referenceMap(index, slot).get(id));
}

// A target row can be declared on one slot and name another (a use row on an
// item targeting scenery), so resolve the target through the slot that owns
// it. The item label keeps its ID suffix; every other slot uses the shared
// slot label.
export function targetLabel(index: RenderIndex, id: string): string {
  const slot = kindOf(index, id);
  return slot === undefined || slot === 'items'
    ? itemLabel(index, id)
    : targetName(index, id);
}
