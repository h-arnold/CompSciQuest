// DESIGN-OWNED GAP: referenced by application-and-ui.md §3.2 (RoomDefinition)
// but not defined there; the design docs own a later canonical definition.
// Contract owned by this file: mirrors Exit in src/core/Exit.ts
// (direction, target and preconditions).
import type { Direction } from '../types/domain';
import type { Condition } from '../core/rules/Condition';
import type { LocationState } from '../core/locations/LocationState';

export interface ExitDefinition {
  readonly direction: Direction;
  readonly targetRoomId: string;
  // Authored exits may declare composite conditions (`all`, `any`, `not`);
  // the runtime RuleEngine evaluates them with the shared ConditionEvaluator.
  readonly preconditions: readonly Condition[];
  // Optional authored in-world denial shown by RuleEngine when a gate is shut.
  // Omitted when the author supplies no feedback; never an explicit undefined.
  readonly blockedText?: string;
  // Optional per-state note for the generated location line. Keyed by the
  // resolved location state; omitted when the author supplies no note.
  readonly stateText?: Readonly<Partial<Record<LocationState, string>>>;
}
