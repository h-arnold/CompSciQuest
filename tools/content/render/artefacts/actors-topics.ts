// Actor, actor-state, topic and node printers for the quest renderer
// (quests.md §6, §8; quests-renderer plan §5.6). Every printer is total over
// malformed catalogue data: absent fields print nothing and never throw.

import {
  asObjectArray,
  asRecord,
  asText,
  stringList,
} from '../../gates/common.ts';
import { conditionText, referenceLabel } from '../conditions.ts';
import { boldLabel, seenEarlierLine, wrapProse } from '../markdown.ts';
import type { RenderIndex } from '../index.ts';
import {
  coveredFields,
  variantLines,
  variantOnlyLines,
  type VariantTextOptions,
} from '../variants.ts';
import { aliasNames, topicPrompt } from './labels.ts';
import type { ArtefactRenderOptions } from './options.ts';

// --- Actors ----------------------------------------------------------------

// The short entry: aliases and the initial state. Actor prose is all the
// catalogue carries, so the entry prints in full at every appearance
// (P §5.10, QR-DUP-03).
export function actorEntryLines(
  data: Readonly<Record<string, unknown>>,
): readonly string[] {
  const aliases = aliasNames(data['aliases']);
  const initialStateId = asText(data['initialStateId']);
  return [
    ...(aliases.length === 0 ? [] : [`Aliases: ${aliases.join(', ')}`]),
    ...(initialStateId.length === 0
      ? []
      : [`Initial state: ${initialStateId}`]),
  ];
}

export function actorStateLines(
  data: Readonly<Record<string, unknown>>,
): readonly string[] {
  const stateDesc = asText(data['stateDesc']);
  const specialDesc = asText(data['specialDesc']);
  return [
    ...(stateDesc.length === 0 ? [] : wrapProse(stateDesc)),
    ...(specialDesc.length === 0 ? [] : wrapProse(specialDesc)),
  ];
}

// --- Topics ----------------------------------------------------------------

const ASK_TELL_KINDS = new Set(['ask', 'tell', 'askTell']);

function matchText(
  index: RenderIndex,
  match: Readonly<Record<string, unknown>>,
): string {
  const kind = asText(match['kind']);
  if (ASK_TELL_KINDS.has(kind)) {
    const ids = stringList(match['objectIds']);
    return ids.length === 0
      ? kind
      : `${kind} ${ids.map((id) => referenceLabel(index, id)).join(', ')}`;
  }
  if (kind === 'give' || kind === 'show') {
    const ids = stringList(match['itemIds']);
    return ids.length === 0
      ? kind
      : `${kind} ${ids.map((id) => referenceLabel(index, id)).join(', ')}`;
  }
  if (kind === 'special') {
    const keywords = stringList(match['keywords']);
    return keywords.length === 0 ? 'special' : `special ${keywords.join(', ')}`;
  }
  return kind;
}

export function topicBodyLines(
  data: Readonly<Record<string, unknown>>,
  options: ArtefactRenderOptions,
  isRepeat: boolean = false,
): readonly string[] {
  const lines: string[] = [];
  // Match and active-when share one meta line (a single present field
  // prints alone; neither present prints no meta line), then a blank.
  const meta: string[] = [];
  const match = asRecord(data['match']);
  if (match !== undefined) {
    const text = matchText(options.index, match);
    if (text.length > 0) meta.push(`Match: ${text}`);
  }
  if (data['isActive'] !== undefined) {
    meta.push(`Active when: ${conditionText(options.index, data['isActive'])}`);
  }
  if (meta.length > 0) lines.push(meta.join(' · '), '');
  // Responses are blank-separated per covered field, so rotating plain
  // responses read as separate paragraphs and variant responses keep
  // their own header spacing.
  const variantOptions: VariantTextOptions = {
    index: options.index,
    isSelected: options.isSelected,
    isSlice: options.isSlice,
    ...(isRepeat && { isRepeat: true }),
  };
  const blocks = coveredFields('topic', data)
    .map((covered) => variantLines(covered.value, variantOptions))
    .filter((block) => block.length > 0);
  for (const [position, block] of blocks.entries()) {
    if (position > 0) lines.push('');
    lines.push(...block);
  }
  return lines;
}

// --- Nodes -----------------------------------------------------------------

// A node names its own ID and its topics only: the catalogue drops the
// authoring actorId, so no actor attribution can be printed. An embedded
// topic is the same artefact as the standalone topic of the same ID, so
// it shares the one dedupe registry: a first embedded appearance prints
// in full and registers, a later embedded or standalone appearance
// reduces to the pointer plus the repeat variant form. A slice never
// registers, mirroring artefactLines().
export function nodeLines(
  data: Readonly<Record<string, unknown>>,
  options: ArtefactRenderOptions,
): readonly string[] {
  const defaultTopicId = asText(data['defaultTopicId']);
  const topics = asObjectArray(data['topics']);
  const entries: (readonly string[])[] = [];
  for (const topic of topics) {
    const topicId = asText(topic['id']);
    if (topicId.length === 0) continue;
    const suffix = topicId === defaultTopicId ? ' (default)' : '';
    const leadIn = boldLabel(topicPrompt(topic, topicId), topicId, suffix);
    const first = options.isSlice
      ? undefined
      : options.dedupe.visit(topicId, options.dedupeContext);
    entries.push(
      first === undefined
        ? [leadIn, ...topicBodyLines(topic, options)]
        : [
            leadIn,
            seenEarlierLine(first),
            ...variantOnlyLines('topic', topic, {
              index: options.index,
              isSelected: options.isSelected,
              isSlice: false,
              isRepeat: true,
            }),
          ],
    );
  }
  // Embedded topics are blank-separated so one topic's responses never
  // run into the next topic's lead-in.
  return entries.flatMap((entry, position) =>
    position === 0 ? entry : ['', ...entry],
  );
}
