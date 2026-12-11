// PIN 2 prompt-quote fidelity for the quest-content gate (quests.md §9 as
// revised; severities are the proposed reading pending user decision,
// QG-64 to QG-66): double-quoted and curly-quoted spans at traced room
// descriptions, refed hint levels and step outlines are checked against
// normalised authored prompts under the shared expansion predicate.

import { variantsOf } from '../../../src/content/ConditionalText.ts';
import type { Finding } from '../contracts.ts';
import { asObjectArray, asRecord, asText, finding } from './common.ts';
import type { FactsWalk } from '../render/facts.ts';
import type { RenderIndex } from '../render/index.ts';
import type { StepNode } from '../render/modelTypes.ts';
import { coveredFields } from '../render/variants.ts';

type WalkOf = FactsWalk;

export function tracedSteps(walk: FactsWalk): readonly StepNode[] {
  return walk.ordered.map(({ step }) => step);
}

// --- PIN 2: prompt-quote fidelity ------------------------------------------

// Normalised authored prompts (QG-64 to QG-66 shared predicate): every topic
// prompt with all parenthesis characters removed, trimmed — the hint-gate
// and menuLabel convention.
function normalisedPrompts(index: RenderIndex): readonly string[] {
  const prompts: string[] = [];
  for (const entry of index.topics.values()) {
    const prompt = asText(entry.data['prompt']).replaceAll(/[()]/gu, '').trim();
    if (prompt.length > 0 && !prompts.includes(prompt)) prompts.push(prompt);
  }
  return prompts;
}

// Double-quoted and curly double-quoted spans, case preserved. Backtick and
// single-quoted spans are outside the extraction by design. A plain scan
// keeps extraction linear and total over unterminated quotes.
function spansBetween(
  text: string,
  open: string,
  close: string,
): readonly string[] {
  const spans: string[] = [];
  let cursor = 0;
  for (;;) {
    const start = text.indexOf(open, cursor);
    if (start === -1) return spans;
    const end = text.indexOf(close, start + open.length);
    if (end === -1) return spans;
    spans.push(text.slice(start + open.length, end));
    cursor = end + close.length;
  }
}

function quotedSpans(text: string): readonly string[] {
  return [...spansBetween(text, '"', '"'), ...spansBetween(text, '“', '”')];
}

interface SpanCore {
  readonly core: string;
  readonly hasEllipsis: boolean;
}

// Strip one trailing ellipsis (… or ..., optionally space-preceded) to give
// the span's core. A span without one keeps its whole text as the core.
function spanCore(span: string): SpanCore {
  const withoutDots = span.endsWith('...') ? span.slice(0, -3) : span;
  const withoutEllipsis = span.endsWith('…') ? span.slice(0, -1) : withoutDots;
  const hasEllipsis = withoutEllipsis !== span;
  return {
    core: hasEllipsis ? withoutEllipsis.trimEnd() : withoutEllipsis,
    hasEllipsis,
  };
}

// The finding for one span, or undefined when it passes: the core must be at
// least 12 characters and a prefix of some normalised prompt, and either
// differ from that prompt or carry an ellipsis — unless the core exactly
// equals some normalised prompt with no ellipsis, in which case the exact
// match passes and wins over a longer prompt it also prefixes.
function promptFinding(
  prompts: readonly string[],
  span: string,
): string | undefined {
  const { core, hasEllipsis } = spanCore(span);
  if (core.length < 12) return undefined;
  const candidates = prompts.filter((prompt) => prompt.startsWith(core));
  if (candidates.length === 0) return undefined;
  if (!hasEllipsis && candidates.includes(core)) return undefined;
  return candidates.find((prompt) => prompt === core) ?? candidates[0];
}

function quoteFindingsIn(
  path: string,
  entryId: string,
  siteLabel: string,
  text: string,
  prompts: readonly string[],
  seen: ReadonlySet<string>,
): readonly Finding[] {
  const found: Finding[] = [];
  const local = new Set(seen);
  for (const span of quotedSpans(text)) {
    const prompt = promptFinding(prompts, span);
    if (prompt === undefined || local.has(span)) continue;
    local.add(span);
    found.push(
      finding(
        path,
        entryId,
        `quoted span "${span}" ${siteLabel} is a truncated form of authored prompt "${prompt}"`,
        'quest-content',
      ),
    );
  }
  return found;
}

// The texts of one conditional-text value: the string itself, or a block's
// default plus every yielded variant text.
function conditionalTexts(value: unknown): readonly string[] {
  if (typeof value === 'string') return [value];
  const record = asRecord(value);
  if (record === undefined) return [];
  const fallback = record['default'];
  const texts: string[] = [];
  if (typeof fallback === 'string') texts.push(fallback);
  for (const variant of variantsOf(record)) texts.push(variant.text);
  return texts;
}

// Traced rooms: the effective room of a traced step, or a room in a traced
// step's refs.rooms, deduped in walk order. Only the covered description
// field is a PIN 2 site; exit texts and item descriptions are not.
function tracedRoomIds(walk: WalkOf): readonly string[] {
  const ids: string[] = [];
  for (const step of tracedSteps(walk)) {
    for (const roomId of [step.effectiveRoom, ...step.refs.rooms]) {
      if (roomId.length > 0 && !ids.includes(roomId)) ids.push(roomId);
    }
  }
  return ids;
}

function roomQuoteFindings(
  index: RenderIndex,
  path: string,
  walk: WalkOf,
  prompts: readonly string[],
): readonly Finding[] {
  const found: Finding[] = [];
  for (const roomId of tracedRoomIds(walk)) {
    const entry = index.rooms.get(roomId);
    if (entry === undefined) continue;
    for (const covered of coveredFields('room', entry.data)) {
      if (covered.field !== 'description') continue;
      for (const text of conditionalTexts(covered.value)) {
        found.push(
          ...quoteFindingsIn(
            path,
            roomId,
            `in the description of room '${roomId}'`,
            text,
            prompts,
            new Set(),
          ),
        );
      }
    }
  }
  return found;
}

// Refed hint sequences only: every level text of a sequence some traced
// step refs in refs.hints.
function hintQuoteFindings(
  index: RenderIndex,
  path: string,
  walk: WalkOf,
  prompts: readonly string[],
): readonly Finding[] {
  const found: Finding[] = [];
  const hintIds: string[] = [];
  for (const step of tracedSteps(walk)) {
    for (const hintId of step.refs.hints) {
      if (!hintIds.includes(hintId)) hintIds.push(hintId);
    }
  }
  for (const hintId of hintIds) {
    const entry = index.hints.get(hintId);
    if (entry === undefined) continue;
    const levels = asObjectArray(entry.data['levels']);
    for (const level of levels) {
      const levelNumber = String(level['level'] ?? '');
      found.push(
        ...quoteFindingsIn(
          path,
          hintId,
          `in hint sequence '${hintId}' level ${levelNumber}`,
          asText(level['text']),
          prompts,
          new Set(),
        ),
      );
    }
  }
  return found;
}

// Step outlines only; group, chain and quest-root outlines are not sites.
function outlineQuoteFindings(
  path: string,
  walk: WalkOf,
  prompts: readonly string[],
): readonly Finding[] {
  const found: Finding[] = [];
  for (const step of tracedSteps(walk)) {
    found.push(
      ...quoteFindingsIn(
        path,
        step.id,
        `in the outline of step '${step.id}'`,
        step.outline,
        prompts,
        new Set(),
      ),
    );
  }
  return found;
}

export function quoteFindings(
  index: RenderIndex,
  path: string,
  walk: WalkOf,
): readonly Finding[] {
  const prompts = normalisedPrompts(index);
  return [
    ...roomQuoteFindings(index, path, walk, prompts),
    ...hintQuoteFindings(index, path, walk, prompts),
    ...outlineQuoteFindings(path, walk, prompts),
  ];
}
