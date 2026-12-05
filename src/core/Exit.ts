// Canonical signature from application-and-ui.md §8.
import type { Direction } from '../types/domain';
import type { Condition } from './rules/Condition';
import type { LocationState } from './locations/LocationState';

export interface Exit {
  readonly direction: Direction;
  readonly targetRoomId: string;
  readonly preconditions: readonly Condition[];
  // Optional authored in-world denial shown when a gate is shut.
  readonly blockedText?: string;
  // Optional per-state note for the generated location line.
  readonly stateText?: Readonly<Partial<Record<LocationState, string>>>;
}
