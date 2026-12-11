// Hazard and hint printers for the quest renderer (quests.md §8;
// quests-renderer plan §5.6, §5.10). Hazards charged at quest or group level
// print under their own bold label before the entries they press on; the
// entry printer is supplied by the document emitter so placement shares
// the one lead-in and dedupe wrapper instead of growing a second copy.

import { asObjectArray, asText, stringList } from '../../gates/common.ts';
import {
  conditionText,
  effectList,
  referenceLabel,
  triggerText,
} from '../conditions.ts';
import { blockLabel, wrapProse } from '../markdown.ts';
import type { ArtefactRenderOptions } from './options.ts';

export type HazardEntryPrinter = (id: string) => readonly string[];

export function hazardLines(
  data: Readonly<Record<string, unknown>>,
  options: ArtefactRenderOptions,
): readonly string[] {
  const index = options.index;
  const effects = effectList(index, data['effects']);
  return [
    `Trigger: ${triggerText(index, data['trigger'])}`,
    ...(data['when'] === undefined
      ? []
      : [`When: ${conditionText(index, data['when'])}`]),
    ...(effects.length === 0 ? [] : [`Effects: ${effects}`]),
    `Once: ${data['once'] === true ? 'yes' : 'no'}`,
  ];
}

export function hintLines(
  data: Readonly<Record<string, unknown>>,
  options: ArtefactRenderOptions,
): readonly string[] {
  const index = options.index;
  const targets = stringList(data['targets']);
  const lines: string[] = [
    ...(targets.length === 0
      ? []
      : [
          `Targets: ${targets.map((id) => referenceLabel(index, id)).join(', ')}`,
        ]),
  ];
  const levels = asObjectArray(data['levels']);
  for (const level of levels) {
    lines.push(
      ...wrapProse(
        `Level ${String(level['level'] ?? 0)}: ${asText(level['text'])}`,
      ),
    );
    if (level['unlock'] !== undefined) {
      lines.push(`Unlock: ${conditionText(index, level['unlock'])}`);
    }
  }
  if (data['cooldownTurns'] !== undefined) {
    lines.push(`Cooldown: ${String(data['cooldownTurns'])} turns`);
  }
  return lines;
}

// Level-charged hazards: the bold `Hazards` label and each hazard lead-in
// sit before the steps they press on, sharing the one artefact wrapper
// (P §5.10).
export function hazardPlacementLines(
  ids: readonly string[],
  printEntry: HazardEntryPrinter,
): readonly string[] {
  if (ids.length === 0) return [];
  return [
    '',
    blockLabel('Hazards'),
    '',
    ...ids.flatMap((id) => printEntry(id)),
  ];
}
