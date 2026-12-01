// Mutable NPC conversation state, the runtime session accessors and the
// primitive that routes an effect list through the injected applier (npcs.md
// §4, §5). No authored content lives here.
import type { Effect } from '../../effects/Effect';
import type { EffectApplier } from '../../effects/EffectApplier';
import type { GameEvent } from '../../events/GameEvent';
import type { ConversationSession, GameState } from '../../GameState';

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

// The conversation is runtime state. These accessors are its single owner so
// effects, lifecycle and the façade never re-derive a speaker from NPC states.
export function conversationOf(
  state: GameState,
): ConversationSession | undefined {
  return state.conversation;
}

export function setConversation(
  state: GameState,
  conversation: ConversationSession | undefined,
): void {
  Reflect.set(state, 'conversation', conversation);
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
