// Actor, actor-state, topic and node printers for the quest renderer
// (quests.md §6, §8; quests-renderer plan §5.6). Every printer is total over
// malformed catalogue data: absent fields print nothing and never throw.

import { asObjectArray, asText } from '../../gates/common.ts';
import { conditionText } from '../conditions.ts';
import {
  boldLabel,
  seenEarlierLine,
  wrapLabelledLeadIn,
  wrapProse,
} from '../markdown.ts';
import {
  attributedTopic,
  type TopicAttribution,
  type TopicReply,
} from '../topics.ts';
import {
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
  return [...(stateDesc.length === 0 ? [] : wrapProse(stateDesc))];
}

// --- Topics ----------------------------------------------------------------

// One reply's lead-in: a single entry, or an absent strategy, prints the bare
// `**Reply**`; several entries under an authored kind print the count and the
// kind verbatim, so an unknown kind is never mapped to a known word. The word
// `variant` marks the entries as alternatives the player may meet, not a
// sequence of replies spoken one after another.
export function replyLeadIn(
  attribution: TopicAttribution,
  reply: TopicReply,
): string {
  const { strategy, replies } = attribution;
  return strategy === undefined || replies.length === 1
    ? '**Reply**'
    : `**Reply variant ${reply.position} of ${replies.length} · ${strategy}**`;
}

// One reply block: the lead-in, a blank, the response prose through the
// variant renderer (so a variant block keeps its own header spacing) and a
// blank. A response that renders no lines still prints its lead-in, so the
// authored ladder stays visible.
function replyLines(
  attribution: TopicAttribution,
  reply: TopicReply,
  variantOptions: VariantTextOptions,
): readonly string[] {
  return [
    replyLeadIn(attribution, reply),
    '',
    ...variantLines(reply.value, variantOptions),
    '',
  ];
}

// The action, then the topic's gating condition when it authors one, then one
// reply block per authored response, or nothing when the topic authors no
// responses: the action sits above the replies it produces.
export function topicBodyLines(
  data: Readonly<Record<string, unknown>>,
  options: ArtefactRenderOptions,
): readonly string[] {
  const attribution = attributedTopic(data, asText(data['id']));
  if (attribution.replies.length === 0) return [];
  const variantOptions: VariantTextOptions = {
    index: options.index,
    isSelected: options.isSelected,
    isSlice: options.isSlice,
  };
  // wrapLabelledLeadIn() already indents every continuation line, and an
  // action with no words prints no block at all.
  const action = wrapLabelledLeadIn('Action', attribution.prompt);
  // The gating condition is the only meta line the default render keeps: an
  // absent `isActive` prints no line, and the match text never prints.
  const gating =
    data['isActive'] === undefined
      ? []
      : [`Active when: ${conditionText(options.index, data['isActive'])}`, ''];
  // A topic whose effects change a room's resolved prose prints the change
  // beside the action that causes it, above the replies it also produces.
  const roomChange =
    options.roomProse?.afterAction({ kind: 'topic', id: asText(data['id']) }) ??
    [];
  return [
    '',
    ...action,
    '',
    ...gating,
    ...roomChange,
    ...(roomChange.length === 0 ? [] : ['']),
    ...attribution.replies.flatMap((reply) =>
      replyLines(attribution, reply, variantOptions),
    ),
  ];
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
