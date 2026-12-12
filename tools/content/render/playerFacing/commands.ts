// Player-facing player commands (quests.md §8 `Player-facing mode`, item 4).
// Every credited use or put row prints as a literal lower-case command with
// display names only, followed by its messages, its room change and any actor
// state it sets.

import { asText } from '../../gates/common.ts';
import type { ActionEntry } from '../actions.ts';
import { actionEntries } from '../actions.ts';
import { atomsAfter, type FactsWalk } from '../facts.ts';
import type { RenderIndex } from '../index.ts';
import type { StepNode } from '../modelTypes.ts';
import { stepFactSources } from '../producers.ts';
import { messageTexts, setStateEffects } from './effects.ts';
import {
  actorStateBlock,
  advanceRoomProse,
  nameOfId,
  rawProseLines,
  visibleName,
  type RoomTracker,
} from './text.ts';

const WILDCARD_ITEM = '<item>';

// The literal the player types: lower case throughout, display names only, no
// effects, requires, flag names or IDs. A nameless item or target prints no
// command rather than falling back to its ID.
function playerCommand(
  index: RenderIndex,
  entry: ActionEntry,
): string | undefined {
  if (entry.field === 'targetedUses') {
    const item = visibleName(index, 'items', entry.declaringId);
    const target = nameOfId(index, asText(entry.row['targetId']));
    return item === undefined || target === undefined
      ? undefined
      : `use ${item} on ${target}`.toLowerCase();
  }
  const target = visibleName(index, entry.declaringSlot, entry.declaringId);
  const itemId = asText(entry.row['itemId']);
  const item =
    itemId.length === 0 ? WILDCARD_ITEM : visibleName(index, 'items', itemId);
  return target === undefined || item === undefined
    ? undefined
    : `put ${item} into ${target}`.toLowerCase();
}

export function commandLines(
  step: StepNode,
  index: RenderIndex,
  walk: FactsWalk,
  tracker: RoomTracker,
): readonly string[] {
  const lines: string[] = [];
  const sources = stepFactSources(step, index, walk.rowCredits);
  const entries = actionEntries(step, index, walk.rowCredits);
  for (const entry of entries) {
    const command = playerCommand(index, entry);
    if (command !== undefined) lines.push('', `\`${command}\``);
    const source = sources.find(
      (candidate) => candidate.kind === 'row' && candidate.id === entry.rowKey,
    );
    // Messages print first, then the room change, then the actor state.
    const messages = messageTexts(entry.row['effects']);
    for (const message of messages) {
      lines.push('', ...rawProseLines(index, message));
    }
    const nextAtoms =
      source === undefined
        ? tracker.atoms
        : atomsAfter(tracker.atoms, source.changes);
    lines.push(
      ...advanceRoomProse(index, step.effectiveRoom, tracker, nextAtoms),
    );
    const states = setStateEffects(entry.row['effects']);
    for (const effect of states) {
      const block = actorStateBlock(index, effect.actorId, effect.stateId);
      if (block.length > 0) lines.push('', ...block);
    }
  }
  return lines;
}
