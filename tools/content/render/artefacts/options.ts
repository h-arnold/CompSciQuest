// Shared context for the quest artefact printers (quests.md §6, §8;
// quests-renderer plan §5.6). One interface keeps every printer's signature
// aligned and lets a new printer reuse the index, dedupe registry and variant
// selection without a second context shape.

import type { Condition } from '../../../../src/core/rules/Condition';
import type { Atom } from '../facts.ts';
import type { RenderIndex } from '../index.ts';
import type { DedupeContext, DedupeRegistry } from '../markdown.ts';
import type { RoomProseAttribution } from '../roomProse.ts';

export interface ArtefactRenderOptions {
  readonly index: RenderIndex;
  readonly dedupe: DedupeRegistry;
  // The heading a repeat appearance points at: the current step for step
  // artefacts, the quest or group for level-charged hazards.
  readonly dedupeContext: DedupeContext;
  readonly isSlice: boolean;
  readonly isSelected: (when: Condition) => boolean;
  // The step's entry atoms, so a room description resolves against the state
  // the step starts in. Absent outside a full step render.
  readonly roomAtoms?: ReadonlyMap<string, Atom>;
  // The step's room-prose change reporter. Absent when the caller prints no
  // change blocks.
  readonly roomProse?: RoomProseAttribution;
}
