// Shared context for the quest artefact printers (quests.md §6, §8;
// quests-renderer plan §5.6). One interface keeps every printer's signature
// aligned and lets a new printer reuse the index, dedupe registry and variant
// selection without a second context shape.

import type { Condition } from '../../../../src/core/rules/Condition';
import type { RenderIndex } from '../index.ts';
import type { DedupeRegistry } from '../markdown.ts';

export interface ArtefactRenderOptions {
  readonly index: RenderIndex;
  readonly dedupe: DedupeRegistry;
  readonly isSlice: boolean;
  readonly isSelected: (when: Condition) => boolean;
}
