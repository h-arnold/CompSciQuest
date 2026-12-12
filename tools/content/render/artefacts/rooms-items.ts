// Room, exit, scenery and item printers plus the artefact entry point for the
// quest renderer (quests.md §6, §8; quests-renderer plan §5.6, §5.9, §5.10).
// Every printer is total over malformed catalogue data: a missing field prints
// the lead-in with whatever is available and never throws. The other domains'
// printers are dispatched from here so one wrapper owns lead-in text, first-
// appearance reduction and the actor exemption.

import type { VariantOwnerKind } from '../../../../src/content/VariantTextValidation';
import {
  asObjectArray,
  asRecord,
  asText,
  stringList,
} from '../../gates/common.ts';
import { conditionText, effectList, itemLabel } from '../conditions.ts';
import {
  blockLabel,
  boldLabel,
  seenEarlierLine,
  type DedupeContext,
} from '../markdown.ts';
import { referenceMap, roomName, type ReferenceSlot } from '../index.ts';
import { roomDescriptionLines } from '../roomProse.ts';
import {
  coveredTextLines,
  variantOnlyLines,
  type VariantTextOptions,
} from '../variants.ts';
import {
  actorEntryLines,
  actorStateLines,
  nodeLines,
  topicBodyLines,
} from './actors-topics.ts';
import { hazardLines, hintLines } from './hazards-hints.ts';
import { aliasNames, slotLabel, targetLabel } from './labels.ts';
import type { ArtefactRenderOptions } from './options.ts';
import { puzzleLines, quizLines } from './puzzles-quizzes.ts';

function ownerKindOf(slot: ReferenceSlot): VariantOwnerKind | undefined {
  switch (slot) {
    case 'rooms': {
      return 'room';
    }
    case 'items': {
      return 'item';
    }
    case 'scenery': {
      return 'scenery';
    }
    case 'topics': {
      return 'topic';
    }
    default: {
      return undefined;
    }
  }
}

function variantOptions(
  options: ArtefactRenderOptions,
  isRepeat: boolean = false,
): VariantTextOptions {
  return {
    index: options.index,
    isSelected: options.isSelected,
    isSlice: options.isSlice,
    ...(isRepeat && { isRepeat: true }),
  };
}

// --- Exits and rooms -------------------------------------------------------

function exitLines(
  exit: Readonly<Record<string, unknown>>,
  options: ArtefactRenderOptions,
): readonly string[] {
  const direction = asText(exit['direction']);
  const target = asText(exit['targetRoomId']);
  const lines = [
    `Exit ${direction}: ${roomName(options.index, target)} (${target})`,
  ];
  const conditions = Array.isArray(exit['preconditions'])
    ? exit['preconditions']
    : [];
  if (conditions.length > 0) {
    lines.push(
      `Preconditions: ${conditions.map((condition) => conditionText(options.index, condition)).join('; ')}`,
    );
  }
  const blocked = asText(exit['blockedText']);
  if (blocked.length > 0) lines.push(`Blocked: ${blocked}`);
  const stateText = asRecord(exit['stateText']);
  if (stateText !== undefined) {
    for (const [state, text] of Object.entries(stateText)) {
      if (typeof text === 'string' && text.length > 0) {
        lines.push(`State ${state}: ${text}`);
      }
    }
  }
  return lines;
}

function roomLines(
  data: Readonly<Record<string, unknown>>,
  options: ArtefactRenderOptions,
): readonly string[] {
  const rowChanges =
    options.roomProse?.afterRowsForRoom(asText(data['id'])) ?? [];
  // The description is a prose block, so a blank separates it from whatever
  // follows: a row change block, the exits, or nothing. A room with neither a
  // description nor a row change still prints its exits with no leading blank.
  const description = roomDescriptionLines(data, options);
  const body =
    description.length === 0
      ? [...rowChanges]
      : [...description, '', ...rowChanges];
  const lines: string[] = body.length === 0 ? [] : [...body, ''];
  const exits = asObjectArray(data['exits']);
  for (const exit of exits) {
    lines.push(...exitLines(exit, options));
  }
  return lines;
}

// --- Items -----------------------------------------------------------------

function itemSummary(
  data: Readonly<Record<string, unknown>>,
  options: ArtefactRenderOptions,
): readonly string[] {
  const parts: string[] = [];
  if (data['portable'] === true) parts.push('portable');
  const fixture = asText(data['fixture']);
  if (fixture.length > 0) parts.push(`fixture: ${fixture}`);
  if (data['locked'] === true) parts.push('locked');
  const unlockedBy = stringList(data['unlockedBy']);
  if (unlockedBy.length > 0) {
    parts.push(
      `unlocked by ${unlockedBy.map((id) => itemLabel(options.index, id)).join(', ')}`,
    );
  }
  return parts;
}

function targetedUseLines(
  data: Readonly<Record<string, unknown>>,
  options: ArtefactRenderOptions,
): readonly string[] {
  return asObjectArray(data['targetedUses']).map((row) => {
    const targetId = asText(row['targetId']);
    const roomId = asText(row['roomId']);
    const requires = stringList(row['requires']);
    const effects = effectList(options.index, row['effects']);
    const requirement =
      requires.length === 0 ? '' : ` requires ${requires.join(', ')}`;
    const room = roomName(options.index, roomId);
    return `- Use on ${targetLabel(options.index, targetId)} in ${room} (${roomId})${requirement}: ${effects}`;
  });
}

function targetedPutLines(
  data: Readonly<Record<string, unknown>>,
  options: ArtefactRenderOptions,
): readonly string[] {
  const targetId = asText(data['id']);
  return asObjectArray(data['targetedPuts']).map((row) => {
    const itemId = asText(row['itemId']);
    const roomId = asText(row['roomId']);
    const putItem =
      itemId.length === 0 ? 'any item' : itemLabel(options.index, itemId);
    const effects = effectList(options.index, row['effects']);
    return `- Put ${putItem} into ${itemLabel(options.index, targetId)} in ${roomName(options.index, roomId)} (${roomId}): ${effects}`;
  });
}

function itemLines(
  data: Readonly<Record<string, unknown>>,
  options: ArtefactRenderOptions,
): readonly string[] {
  const aliases = aliasNames(data['aliases']);
  const summary = itemSummary(data, options);
  const uses = targetedUseLines(data, options);
  const puts = targetedPutLines(data, options);
  return [
    ...(aliases.length === 0 ? [] : [`Aliases: ${aliases.join(', ')}`]),
    ...(summary.length === 0 ? [] : [`Item: ${summary.join(' · ')}`]),
    ...coveredTextLines('item', data, variantOptions(options)),
    // Targeted rows print as labelled bullets in the item entry (never as
    // a trailing unlabelled paragraph); an empty kind prints no label.
    ...(uses.length === 0 ? [] : ['', blockLabel('Targeted uses'), ...uses]),
    ...(puts.length === 0 ? [] : ['', blockLabel('Targeted puts'), ...puts]),
  ];
}

// --- Scenery ---------------------------------------------------------------

function sceneryLines(
  data: Readonly<Record<string, unknown>>,
  options: ArtefactRenderOptions,
): readonly string[] {
  const roomId = asText(data['roomId']);
  const lines: string[] = [
    `Room: ${roomName(options.index, roomId)} (${roomId})`,
  ];
  const aliases = aliasNames(data['aliases']);
  if (aliases.length > 0) lines.push(`Aliases: ${aliases.join(', ')}`);
  lines.push(...coveredTextLines('scenery', data, variantOptions(options)));
  return lines;
}

// --- Entry point -----------------------------------------------------------

// Actor short entries carry no fuller prose to reduce, so they print in full
// at every appearance (P §5.10, QR-DUP-03). Every other slot reduces to a
// pointer after its first appearance.
const DEDUPE_EXEMPT_SLOTS: ReadonlySet<ReferenceSlot> = new Set(['actors']);

function repeatedLines(
  slot: ReferenceSlot,
  id: string,
  options: ArtefactRenderOptions,
  firstContext: DedupeContext,
): readonly string[] {
  const lines = [seenEarlierLine(firstContext)];
  const ownerKind = ownerKindOf(slot);
  const entry = referenceMap(options.index, slot).get(id);
  if (ownerKind === undefined || entry === undefined) return lines;
  // A repeated room keeps the pointer and, only when its description is a
  // variant block, prints the resolved prose again: the state may have changed
  // since the first appearance. A plain string adds nothing. A credited row's
  // change block follows that prose beside its cause, exactly as the room's
  // first appearance prints it. The entry and change blocks are prose, so one
  // blank separates them from the pointer, from each other, and from the next
  // room's bold lead-in, mirroring the first appearance's trailing blank. A
  // room with neither prints the pointer alone.
  if (slot === 'rooms') {
    const description = roomDescriptionLines(entry.data, options, true);
    const rowChanges = options.roomProse?.afterRowsForRoom(id) ?? [];
    const body =
      description.length === 0
        ? [...rowChanges]
        : [...description, '', ...rowChanges];
    if (body.length > 0) lines.push('', ...body, '');
  } else {
    lines.push(
      ...variantOnlyLines(ownerKind, entry.data, variantOptions(options, true)),
    );
  }
  return lines;
}

function bodyLines(
  slot: ReferenceSlot,
  data: Readonly<Record<string, unknown>>,
  options: ArtefactRenderOptions,
): readonly string[] {
  switch (slot) {
    case 'rooms': {
      return roomLines(data, options);
    }
    case 'items': {
      return itemLines(data, options);
    }
    case 'scenery': {
      return sceneryLines(data, options);
    }
    case 'actors': {
      return actorEntryLines(data);
    }
    case 'actorStates': {
      return actorStateLines(data);
    }
    case 'topics': {
      return topicBodyLines(data, options);
    }
    case 'nodes': {
      return nodeLines(data, options);
    }
    case 'puzzles': {
      return puzzleLines(data, options);
    }
    case 'quizzes': {
      return quizLines(data, options);
    }
    case 'hazards': {
      return hazardLines(data, options);
    }
    case 'hints': {
      return hintLines(data, options);
    }
  }
}

export function artefactLines(
  slot: ReferenceSlot,
  id: string,
  options: ArtefactRenderOptions,
): readonly string[] {
  const entry = referenceMap(options.index, slot).get(id);
  const label = slotLabel(slot, id, entry);
  // Artefact entries are bold lead-ins, never headings: the ID suffix is
  // suppressed when the label already is the ID (F8, markdown.boldLabel).
  const lines: string[] = [boldLabel(label, id)];
  const first =
    options.isSlice || DEDUPE_EXEMPT_SLOTS.has(slot)
      ? undefined
      : options.dedupe.visit(id, options.dedupeContext);
  if (first !== undefined) {
    lines.push(...repeatedLines(slot, id, options, first));
    return lines;
  }
  lines.push(...bodyLines(slot, entry?.data ?? {}, options));
  return lines;
}
