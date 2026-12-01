// Conversation entry, exit and active-node lifecycle (npcs.md §4, §7). The
// runtime session owns the speaker; actor states keep only authored
// presentation. This module assembles events around the session transitions.
import type { GameEvent } from '../../events/GameEvent';
import type { TurnContext } from '../../TurnContext';
import type { NpcDependencies } from '../NpcDependencies';
import {
  applyAll,
  conversationOf,
  mutableNpc,
  setConversation,
} from './ConversationState';

export function startConversation(
  context: TurnContext,
  actorId: string,
  dependencies: NpcDependencies,
  events: GameEvent[],
): void {
  const { bundle, applier } = dependencies;
  const npc = mutableNpc(context.state, actorId);
  if (npc === undefined || conversationOf(context.state)?.actorId === actorId) {
    return;
  }
  setConversation(context.state, { actorId });
  events.push({ type: 'conversation-started', actorId });
  const definition = bundle.actorStates.getById(npc.stateId);
  applyAll(definition?.onEnter ?? [], applier, events);
}

export function endConversation(
  context: TurnContext,
  actorId: string,
  reason: string,
  events: GameEvent[],
): void {
  if (conversationOf(context.state)?.actorId !== actorId) return;
  setConversation(context.state, undefined);
  events.push({ type: 'conversation-ended', actorId, reason });
}

// A consumed non sticky pick exits its node and closes the session. An
// authored exit-node effect ends only the node, so the session stays open.
export function expireNode(
  context: TurnContext,
  actorId: string,
  dependencies: NpcDependencies,
  events: GameEvent[],
): void {
  const npc = mutableNpc(context.state, actorId);
  if (npc?.activeNodeId === undefined) return;
  applyAll([{ kind: 'exit-node', actorId }], dependencies.applier, events);
  setConversation(context.state, undefined);
  events.push({ type: 'conversation-ended', actorId, reason: 'node expired' });
}
