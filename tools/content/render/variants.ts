// Covered-text printing for the quest renderer (quests.md §6, §8,
// quests-renderer plan §5.9): plain strings verbatim with paragraph breaks,
// variant blocks in authored order with the default last, an optional
// selected-at-this-step annotation, and entity-marker substitution for room
// descriptions. Field names come only from the exported VARIANT_TEXT_FIELDS
// registry, so a new covered field needs no edit here.

import {
  variantsOf,
  type TextVariant,
} from '../../../src/content/ConditionalText.ts';
import {
  VARIANT_TEXT_FIELDS,
  fieldValue,
  type VariantOwnerKind,
} from '../../../src/content/VariantTextValidation.ts';
import type { Condition } from '../../../src/core/rules/Condition';
import { asRecord } from '../gates/common.ts';
import { conditionBullets, conditionText } from './conditions.ts';
import type { RenderIndex } from './index.ts';
import { blockLabel, wrapProse } from './markdown.ts';

export interface CoveredField {
  readonly field: string;
  readonly value: unknown;
}

export interface VariantTextOptions {
  readonly index: RenderIndex;
  readonly isSelected?: (when: Condition) => boolean;
  readonly resolveMarkers?: boolean;
  // A slice render expands its artefacts in full, so a no-selection slice
  // prints every variant (never the repeat form).
  readonly isSlice?: boolean;
  // A repeat appearance prints the selected variant only, or the default
  // plus a one-line list of the other variants when none is selected.
  readonly isRepeat?: boolean;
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

// The bold label each covered item field prints under. Success and blocked
// branches label separately so the two texts never merge into one block.
export const ITEM_FIELD_LABELS: Readonly<Record<string, string>> = {
  description: 'Description',
  refusalText: 'Refusal',
  unlockText: 'Unlock text',
  'useText.success': 'Use text (success)',
  'useText.blocked': 'Use text (blocked)',
  'interactionText.success': 'Interaction text (success)',
  'interactionText.blocked': 'Interaction text (blocked)',
};

// An item field prints its label line and a blank before its lines, but an
// absent field (no lines) prints no label at all.
function labelledItemField(
  ownerKind: VariantOwnerKind,
  field: string,
  lines: readonly string[],
): readonly string[] {
  if (ownerKind !== 'item' || lines.length === 0) return lines;
  const label = ITEM_FIELD_LABELS[field];
  return label === undefined ? lines : ['', blockLabel(label), '', ...lines];
}

export function markerName(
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

// The player-facing reading of the same markers: the display name only, and a
// marker whose entry does not resolve prints nothing. No raw `${...}` marker,
// ID or invented placeholder reaches the reader, and the surrounding authored
// prose stays.
export function substituteMarkerNames(
  index: RenderIndex,
  text: string,
): string {
  return text.replaceAll(
    /\$\{(item|npc):([^}]+)\}/gu,
    (_whole: string, kind: string, id: string) =>
      markerName(index, kind, id) ?? '',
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
    labelledItemField(
      ownerKind,
      covered.field,
      variantLines(covered.value, options),
    ),
  );
}

const SELECTED_VARIANT_HEADER = '**Variant — selected at this step**';
const VARIANT_HEADER = '**Variant**';

// Marker substitution runs before the wrap so a marker expands whole and
// never straddles a line break.
function renderedText(options: VariantTextOptions, text: string): string {
  return options.resolveMarkers === true
    ? substituteMarkers(options.index, text)
    : text;
}

// One conditioned variant: bold header first (the selected marker leads the
// header when the trace selects this variant), the `When:` bullet list, a
// blank, the wrapped text and a blank.
function variantBlockLines(
  options: VariantTextOptions,
  variant: TextVariant,
  isSelected: boolean,
): readonly string[] {
  const text = renderedText(options, variant.text);
  return [
    '',
    isSelected ? SELECTED_VARIANT_HEADER : VARIANT_HEADER,
    'When:',
    ...conditionBullets(options.index, variant.when),
    '',
    ...wrapProse(text),
    '',
  ];
}

// The default under its bold label, a blank, the wrapped text and a blank.
function defaultBlockLines(
  options: VariantTextOptions,
  fallback: string,
): readonly string[] {
  return [
    '',
    blockLabel('Default'),
    '',
    ...wrapProse(renderedText(options, fallback)),
    '',
  ];
}

// A no-selection repeat: the default in full (its label prints even when
// the block authors no default string, so the empty block is visible) and
// the conditioned variants as one line of conditions.
function noSelectionRepeatLines(
  options: VariantTextOptions,
  variants: readonly TextVariant[],
  fallback: unknown,
): readonly string[] {
  const lines: string[] = ['', blockLabel('Default'), ''];
  if (typeof fallback === 'string') {
    lines.push(...wrapProse(renderedText(options, fallback)), '');
  }
  if (variants.length > 0) {
    lines.push(
      `Other variants at first appearance: ${variants
        .map((variant) => conditionText(options.index, variant.when))
        .join('; ')}`,
      '',
    );
  }
  return lines;
}

// A covered text field: a plain string wraps verbatim with paragraph breaks
// preserved; a block prints per the selection branch. Any selected variant
// prints alone in full (several selected variants all print); a
// no-selection repeat prints the default (an empty Default label when the
// block authors none) plus a one-line list of the other variants; every
// other appearance prints all variants in authored order plus the default
// when present. A malformed value prints nothing.
export function variantLines(
  value: unknown,
  options: VariantTextOptions,
): readonly string[] {
  if (typeof value === 'string') {
    return wrapProse(renderedText(options, value));
  }
  const record = asRecord(value);
  if (record === undefined) return [];
  const variants = variantsOf(value);
  const selectedFlags = variants.map(
    (variant) => options.isSelected?.(variant.when) === true,
  );
  const lines: string[] = [];
  if (selectedFlags.some(Boolean)) {
    for (const [position, variant] of variants.entries()) {
      if (selectedFlags[position] === true) {
        lines.push(...variantBlockLines(options, variant, true));
      }
    }
    return lines;
  }
  const fallback = record['default'];
  if (options.isRepeat === true && options.isSlice !== true) {
    return noSelectionRepeatLines(options, variants, fallback);
  }
  for (const variant of variants) {
    lines.push(...variantBlockLines(options, variant, false));
  }
  if (typeof fallback === 'string') {
    lines.push(...defaultBlockLines(options, fallback));
  }
  return lines;
}

// A repeated artefact still expands its variant-bearing fields, but only
// under the repeat display above: plain strings reduce away entirely.
export function variantOnlyLines(
  ownerKind: VariantOwnerKind,
  owner: Readonly<Record<string, unknown>>,
  options: VariantTextOptions,
): readonly string[] {
  return coveredFields(ownerKind, owner).flatMap((covered) =>
    variantsOf(covered.value).length === 0
      ? []
      : labelledItemField(
          ownerKind,
          covered.field,
          variantLines(covered.value, options),
        ),
  );
}
