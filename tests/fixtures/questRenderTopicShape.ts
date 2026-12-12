// Assertions for the per-topic attribution shape the quest renderer default
// render prints (matrix QR-ATT-01, QR-ATT-03 and QR-ATT-08; quests.md §8
// intended NEW structure). The helpers read only the printed Markdown, never
// the renderer, and live here so the artefact and dedupe suites share one
// definition instead of duplicating it.
import { expect } from 'vitest';
import { replyLeadIn } from '../../tools/content/render/artefacts/actors-topics';
import type {
  TopicAttribution,
  TopicReply,
} from '../../tools/content/render/topics';

export interface TopicAttributionOptions {
  readonly kind?: string;
  // The gating condition the card authors, printed on its own `Active when:`
  // line beneath the action when present. Absent or `undefined` means "no
  // gating line", so a caller can pass a row field straight through.
  readonly activeWhen?: string;
  // The printed text of each response, in card order. A variant-bearing
  // response prints its block instead of one plain line, so a caller passing
  // such a topic gives the count via `replyCount` and checks the block
  // separately.
  readonly responses?: readonly string[];
  // The number of authored responses when at least one prints a variant
  // block rather than plain prose; only the lead-ins are asserted then.
  readonly replyCount?: number;
}

// Asserts the action line, the optional retained `Active when:` line beneath
// it, then one indexed reply lead-in per authored response, each above its
// own blank-separated prose. Returns the topic's lines for further asserts.
//
// The reply block starts at the first `**Reply…` line after the action, not
// at a fixed offset, because the retained gating line sits between them.
export function expectTopicAttribution(
  topic: string,
  prompt: string,
  options: TopicAttributionOptions = {},
): string[] {
  const kind = options.kind ?? 'once';
  const activeWhen = options.activeWhen;
  const responses = options.responses ?? [];
  const replyCount = options.replyCount;
  const lines = topic.split('\n');

  const actionAt = lines.indexOf(`**Action** ${prompt}`);
  expect(actionAt, `action line for ${prompt}`).toBeGreaterThan(0);
  expect(lines[actionAt - 1], 'blank before the action').toBe('');

  // Action, blank, then either the retained gating line and another blank,
  // or straight to the replies.
  expect(lines[actionAt + 1], 'blank after the action').toBe('');
  const gatingOffset = activeWhen === undefined ? 0 : 2;
  if (activeWhen !== undefined) {
    expect(lines[actionAt + 2], 'retained active-when line').toBe(
      `Active when: ${activeWhen}`,
    );
    expect(lines[actionAt + 3], 'blank after the active-when line').toBe('');
  }
  const replyAt = actionAt + 2 + gatingOffset;

  const total = replyCount ?? responses.length;
  expect(total).toBeGreaterThan(0);
  const attribution: TopicAttribution = {
    prompt,
    strategy: total === 1 ? undefined : kind,
    replies: Array.from({ length: total }, (_, offset) => ({
      position: offset + 1,
      value: undefined,
    })),
  };
  const positions = Array.from({ length: total }, (_, offset) => offset);
  for (const position of positions) {
    const reply: TopicReply = { position: position + 1, value: undefined };
    const leadIn = replyLeadIn(attribution, reply);
    const at = replyAt + position * 4;
    expect(lines[at], `reply ${position + 1} lead-in`).toBe(leadIn);
    expect(lines[at + 1], 'blank after the lead-in').toBe('');
    const expected = responses[position];
    if (expected === undefined) continue;
    expect(lines[at + 2]).toBe(expected);
    expect(lines[at + 3], `blank after ${expected}`).toBe('');
  }
  return lines;
}

// The number of `**Reply…` lead-ins a topic prints, so a variant-bearing
// response can be attributed to its action without asserting its prose.
export function replyLeadInsIn(topic: string): readonly string[] {
  return topic
    .split('\n')
    .filter((line) => line.startsWith('**Reply') && line.endsWith('**'));
}

// The three R2b order topics' attribution rows, used by the artefact suite's
// QR-FMT-13 re-pin. Kept beside the helper so the suite stays under the
// source cap. TOPIC_ORDER_A authors one variant response, so only its gating
// line and reply count are declared; its block is pinned by the QR-VAR cases.
export interface TopicAttributionRow {
  readonly id: string;
  readonly prompt: string;
  readonly responses: readonly string[];
  // Omitted when the topic authors no gating condition.
  readonly activeWhen?: string;
  // Omitted unless a response prints a variant block.
  readonly replyCount?: number;
}

export const ORDER_TOPIC_ROWS: readonly TopicAttributionRow[] = [
  {
    id: 'topic-order-a',
    prompt: '(You could ask about the cache.)',
    activeWhen: 'flag `order-a-active` set',
    responses: [],
    replyCount: 1,
  },
  {
    id: 'topic-order-b',
    prompt: '(You could ask about the archivist.)',
    activeWhen:
      'the archivist (npc-archivist) knows topic ' +
      '(You could hand over the cache.) (topic-give-token)',
    responses: ['The second response.', 'The closing response.'],
  },
  {
    id: 'topic-bare-response',
    prompt: '(You could ask about nothing.)',
    responses: ['Bare first response.', 'Bare second response.'],
  },
];

// Assert one declared topic row against its printed section: the row's `id`
// names the artefact, and the remaining fields are the helper's options.
export function expectTopicRow(
  topic: string,
  row: TopicAttributionRow,
): string[] {
  const { prompt, responses, activeWhen, replyCount } = row;
  const options: TopicAttributionOptions = { responses };
  if (activeWhen !== undefined) {
    Object.assign(options, { activeWhen });
  }
  if (replyCount !== undefined) {
    Object.assign(options, { replyCount });
  }
  return expectTopicAttribution(topic, prompt, options);
}
