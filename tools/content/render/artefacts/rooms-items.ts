// Room, exit, scenery and item printers for the quest renderer
// (quests.md §6, §8; quests-renderer plan §5.6, §5.9, §5.10). Every printer is
// total over malformed catalogue data: a missing field prints the heading with
// whatever is available and never throws. Covered text fields are driven by the
// exported VARIANT_TEXT_FIELDS registry, so a new covered field needs no edit.

import type { Condition } from '../../../../src/core/rules/Condition';
import type { VariantOwnerKind } from '../../../../src/content/VariantTextValidation';
import {
  asObjectArray,
  asRecord,
  asText,
  stringList,
} from '../../gates/common.ts';
import { conditionText, effectList, itemLabel } from '../conditions.ts';
import { heading, seenEarlierLine, type DedupeRegistry } from '../markdown.ts';
import {
  referenceMap,
  roomName,
  type IndexEntry,
  type ReferenceSlot,
  type RenderIndex,
} from '../index.ts';
import {
  coveredFields,
  variantLines,
  variantOnlyLines,
  type VariantTextOptions,
} from '../variants.ts';

export interface ArtefactRenderOptions {
  readonly index: RenderIndex;
  readonly dedupe: DedupeRegistry;
  readonly isSlice: boolean;
  readonly isSelected: (when: Condition) => boolean;
}

function textOr(value: unknown, fallback: string): string {
  const text = asText(value);
  return text.length === 0 ? fallback : text;
}

function aliasName(value: unknown): string {
  if (typeof value === 'string') return value;
  const record = asRecord(value);
  return record === undefined ? '' : asText(record['name']);
}

function aliasNames(value: unknown): readonly string[] {
  return Array.isArray(value)
    ? value.map((entry) => aliasName(entry)).filter((name) => name.length > 0)
    : [];
}

function labelOf(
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
      return textOr(data['displayName'], textOr(data['name'], id));
    }
    case 'topics': {
      return textOr(data['prompt'], id);
    }
    default: {
      return textOr(data['title'], textOr(data['name'], id));
    }
  }
}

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
  shouldResolveMarkers: boolean,
): VariantTextOptions {
  return {
    index: options.index,
    isSelected: options.isSelected,
    ...(shouldResolveMarkers && { resolveMarkers: true }),
  };
}

// Every covered text field for one owner kind through the VARIANT_TEXT_FIELDS
// registry, so a new covered field prints with no edit here (P §5.6).
function coveredTextLines(
  ownerKind: VariantOwnerKind,
  data: Readonly<Record<string, unknown>>,
  options: ArtefactRenderOptions,
  shouldResolveMarkers: boolean,
): readonly string[] {
  return coveredFields(ownerKind, data).flatMap((covered) =>
    variantLines(covered.value, variantOptions(options, shouldResolveMarkers)),
  );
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
  const lines: string[] = [...coveredTextLines('room', data, options, true)];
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
    return `Use on ${itemLabel(options.index, targetId)} in ${room} (${roomId})${requirement}: ${effects}`;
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
    return `Put ${putItem} into ${itemLabel(options.index, targetId)} in ${roomName(options.index, roomId)} (${roomId}): ${effects}`;
  });
}

function itemLines(
  data: Readonly<Record<string, unknown>>,
  options: ArtefactRenderOptions,
): readonly string[] {
  const aliases = aliasNames(data['aliases']);
  const summary = itemSummary(data, options);
  return [
    ...(aliases.length === 0 ? [] : [`Aliases: ${aliases.join(', ')}`]),
    ...(summary.length === 0 ? [] : [`Item: ${summary.join(' · ')}`]),
    ...coveredTextLines('item', data, options, false),
    ...targetedUseLines(data, options),
    ...targetedPutLines(data, options),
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
  lines.push(...coveredTextLines('scenery', data, options, false));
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
  firstHeading: string,
  options: ArtefactRenderOptions,
): readonly string[] {
  const lines = [seenEarlierLine(firstHeading)];
  const ownerKind = ownerKindOf(slot);
  const entry = referenceMap(options.index, slot).get(id);
  if (ownerKind === undefined || entry === undefined) return lines;
  lines.push(
    ...variantOnlyLines(
      ownerKind,
      entry.data,
      variantOptions(options, slot === 'rooms'),
    ),
  );
  return lines;
}

export function artefactLines(
  slot: ReferenceSlot,
  id: string,
  level: number,
  options: ArtefactRenderOptions,
): readonly string[] {
  const entry = referenceMap(options.index, slot).get(id);
  const label = labelOf(slot, id, entry);
  const headingText = `${label} (${id})`;
  const lines: string[] = [heading(level, label, id)];
  const first =
    options.isSlice || DEDUPE_EXEMPT_SLOTS.has(slot)
      ? undefined
      : options.dedupe.visit(id, headingText);
  if (first !== undefined) {
    lines.push(...repeatedLines(slot, id, first, options));
    return lines;
  }
  const data = entry?.data ?? {};
  switch (slot) {
    case 'rooms': {
      lines.push(...roomLines(data, options));
      break;
    }
    case 'items': {
      lines.push(...itemLines(data, options));
      break;
    }
    case 'scenery': {
      lines.push(...sceneryLines(data, options));
      break;
    }
    default: {
      break;
    }
  }
  return lines;
}
