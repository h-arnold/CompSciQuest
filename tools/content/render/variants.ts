// Covered-text printing for the quest renderer (quests.md §6, §8,
// quests-renderer plan §5.9): plain strings verbatim with paragraph breaks,
// variant blocks in authored order with the default last, an optional
// selected-at-this-step annotation, and entity-marker substitution for room
// descriptions. Field names come only from the exported VARIANT_TEXT_FIELDS
// registry, so a new covered field needs no edit here.

import { variantsOf } from '../../../src/content/ConditionalText.ts';
import {
  VARIANT_TEXT_FIELDS,
  fieldValue,
  type VariantOwnerKind,
} from '../../../src/content/VariantTextValidation.ts';
import type { Condition } from '../../../src/core/rules/Condition';
import { asRecord } from '../gates/common.ts';
import { conditionText } from './conditions.ts';
import type { RenderIndex } from './index.ts';

export interface CoveredField {
  readonly field: string;
  readonly value: unknown;
}

export interface VariantTextOptions {
  readonly index: RenderIndex;
  readonly isSelected?: (when: Condition) => boolean;
  readonly resolveMarkers?: boolean;
}

// Every value the registry covers on one owner record, in registry order. A
// dotted path walks nested records and `each` fields yield one entry per list
// element, matching the boot-time enumerator's walk.
export function coveredFields(
  ownerKind: VariantOwnerKind,
  owner: Readonly<Record<string, unknown>>,
): readonly CoveredField[] {
  const fields: CoveredField[] = [];
  const specs = VARIANT_TEXT_FIELDS[ownerKind];
  for (const spec of specs) {
    const value = fieldValue(owner, spec.field);
    if (spec.each !== true) {
      fields.push({ field: spec.field, value });
      continue;
    }
    if (!Array.isArray(value)) continue;
    for (const [index, element] of value.entries()) {
      fields.push({ field: `${spec.field}.${index}`, value: element });
    }
  }
  return fields;
}

function markerName(
  index: RenderIndex,
  kind: string,
  id: string,
): string | undefined {
  if (kind === 'item') {
    const entry = index.items.get(id);
    const name = entry?.data['name'];
    return typeof name === 'string' && name.length > 0 ? name : undefined;
  }
  if (kind === 'npc') {
    const entry = index.actors.get(id);
    const name = entry?.data['displayName'] ?? entry?.data['name'];
    return typeof name === 'string' && name.length > 0 ? name : undefined;
  }
  return undefined;
}

// `${item:<id>}` and `${npc:<id>}` become `<name> (<id>)`; an unknown ID keeps
// the raw marker so the reference stays visible instead of vanishing.
export function substituteMarkers(index: RenderIndex, text: string): string {
  return text.replaceAll(
    /\$\{(item|npc):([^}]+)\}/gu,
    (whole: string, kind: string, id: string) => {
      const name = markerName(index, kind, id);
      return name === undefined ? whole : `${name} (${id})`;
    },
  );
}

// Every covered text field for one owner kind through the VARIANT_TEXT_FIELDS
// registry, so a new covered field prints with no printer edit (P §5.6).
export function coveredTextLines(
  ownerKind: VariantOwnerKind,
  owner: Readonly<Record<string, unknown>>,
  options: VariantTextOptions,
): readonly string[] {
  return coveredFields(ownerKind, owner).flatMap((covered) =>
    variantLines(covered.value, options),
  );
}

// A covered text field: plain string verbatim, block as variants in authored
// order then the default under `Default`, malformed value as nothing.
export function variantLines(
  value: unknown,
  options: VariantTextOptions,
): readonly string[] {
  const render = (text: string): string =>
    options.resolveMarkers === true
      ? substituteMarkers(options.index, text)
      : text;
  if (typeof value === 'string') return [render(value)];
  const record = asRecord(value);
  if (record === undefined) return [];
  const lines: string[] = [];
  for (const variant of variantsOf(value)) {
    const isSelected = options.isSelected?.(variant.when) === true;
    lines.push(
      `Variant when ${conditionText(options.index, variant.when)}${isSelected ? ' (selected at this step)' : ''}`,
      render(variant.text),
    );
  }
  const fallback = record['default'];
  if (typeof fallback === 'string') {
    lines.push('Default', render(fallback));
  }
  return lines;
}

// A repeated artefact still expands its variant-bearing fields in full: only
// blocks with variants are exempt from pointer reduction, plain strings are
// not.
export function variantOnlyLines(
  ownerKind: VariantOwnerKind,
  owner: Readonly<Record<string, unknown>>,
  options: VariantTextOptions,
): readonly string[] {
  return coveredFields(ownerKind, owner).flatMap((covered) =>
    variantsOf(covered.value).length === 0
      ? []
      : variantLines(covered.value, options),
  );
}
