// Canonical definition from application-and-ui.md §3.2.
import type { Effect } from '../core/effects/Effect';
import type { ConditionalText } from './ConditionalText';
import type { ExitDefinition } from './ExitDefinition';
import type { SceneryDefinition } from './SceneryDefinition';

export interface RoomDefinition {
  readonly id: string;
  readonly title: string;
  readonly description: ConditionalText;
  readonly exits: readonly ExitDefinition[];
  readonly entryEffects: readonly Effect[];
  readonly score: number; // first-visit award, 0 when not scoreable
  readonly scenery?: readonly SceneryDefinition[]; // omit when the room declares none
}
