// Canonical conditional-text contract from conditional-text.md §Runtime
// contract. A field is either a plain string or a block whose variants are
// tried in order before the default (conditional-text.md §Selection).
import type { Condition } from '../core/rules/Condition';

export interface TextVariant {
  readonly when: Condition;
  readonly text: string;
}

export type ConditionalText =
  | string
  | {
      readonly default: string;
      readonly variants: readonly TextVariant[];
    };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// The one total walk of a conditional-text block over unknown input: a
// non-record value or a plain string yields no variants, a non-array
// `variants` yields none, and an entry is yielded only when both `when` and
// the entry itself are records and `text` is a string. Malformed entries are
// skipped rather than dereferenced (conditional-text.md §Selection).
export function variantsOf(value: unknown): readonly TextVariant[] {
  if (!isRecord(value)) return [];
  const variants: unknown = value['variants'];
  if (!Array.isArray(variants)) return [];
  const result: TextVariant[] = [];
  for (const entry of variants) {
    if (!isRecord(entry)) continue;
    const when: unknown = entry['when'];
    if (!isRecord(when)) continue;
    const text: unknown = entry['text'];
    if (typeof text !== 'string') continue;
    result.push({ when: when as Condition, text });
  }
  return result;
}
