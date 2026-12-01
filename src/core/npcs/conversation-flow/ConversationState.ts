// Mutable NPC conversation state and the primitive that routes an effect list
// through the injected applier (npcs.md §4, §5). No authored content lives here.
import type { Effect } from '../../effects/Effect';
import type { EffectApplier } from '../../effects/EffectApplier';
import type { GameEvent } from '../../events/GameEvent';
import type { GameState } from '../../GameState';

// Engine roles from npcs.md §4/§6, not authored content IDs. The ready state is
// the actor's declared initial state; "talking" is the conversation role.
export const TALKING_STATE = 'talking';

export interface MutableNpcState {
  stateId: string;
  knownTopics: string[];
  inventory: string[];
  activeNodeId?: string;
  topicUses: Record<string, number>;
}

export function mutableNpc(
  state: GameState,
  actorId: string,
): MutableNpcState | undefined {
  return state.npcs[actorId] as MutableNpcState | undefined;
}

export function applyAll(
  effects: readonly Effect[],
  applier: EffectApplier,
  events: GameEvent[],
): void {
  for (const effect of effects) {
    for (const event of applier.apply(effect)) events.push(event);
  }
}

export function speakingActorIds(state: GameState): readonly string[] {
  return Object.entries(state.npcs)
    .filter(([, record]) => record.stateId === TALKING_STATE)
    .map(([id]) => id);
}
