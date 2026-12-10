// Hazard and hint printers for the quest renderer (quests.md §8;
// quests-renderer plan §5.6, §5.10). Hazards charged at quest or group level
// print under their own heading before the entries they press on; the entry
// printer is supplied by the document emitter so placement shares the one
// heading and dedupe wrapper instead of growing a second copy.

import { asObjectArray, asText, stringList } from '../../gates/common.ts';
import {
  conditionText,
  effectList,
  referenceLabel,
  triggerText,
} from '../conditions.ts';
import { plainHeading } from '../markdown.ts';
import type { ArtefactRenderOptions } from './options.ts';

export type HazardEntryPrinter = (
  id: string,
  level: number,
) => readonly string[];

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
      `Level ${String(level['level'] ?? 0)}: ${asText(level['text'])}`,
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

// Level-charged hazards: the kind heading sits one level below the charging
// heading and each hazard one level deeper, before the steps they press on
// (P §5.10).
export function hazardPlacementLines(
  ids: readonly string[],
  level: number,
  printEntry: HazardEntryPrinter,
): readonly string[] {
  if (ids.length === 0) return [];
  return [
    plainHeading(level + 1, 'Hazards'),
    ...ids.flatMap((id) => printEntry(id, level + 2)),
  ];
}
