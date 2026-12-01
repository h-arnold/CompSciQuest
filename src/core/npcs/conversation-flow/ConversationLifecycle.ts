// Conversation entry, exit and active-node lifecycle (npcs.md §4, §7). Every
// state change goes through the injected applier; this module only assembles
// the events around the state transitions.
import type { GameEvent } from '../../events/GameEvent';
import type { TurnContext } from '../../TurnContext';
import type { NpcDependencies } from '../NpcDependencies';
import { applyAll, mutableNpc, TALKING_STATE } from './ConversationState';

export function startConversation(
  context: TurnContext,
  actorId: string,
  dependencies: NpcDependencies,
  events: GameEvent[],
): void {
  const { bundle, applier } = dependencies;
  const npc = mutableNpc(context.state, actorId);
  if (npc === undefined) return;
  events.push({ type: 'conversation-started', actorId });
  const definition = bundle.actorStates.getById(npc.stateId);
  applyAll(definition?.onEnter ?? [], applier, events);
  applyAll(
    [{ kind: 'set-actor-state', actorId, stateId: TALKING_STATE }],
    applier,
    events,
  );
}

export function endConversation(
  context: TurnContext,
  actorId: string,
  reason: string,
  dependencies: NpcDependencies,
  events: GameEvent[],
): void {
  const { applier, bundle } = dependencies;
  const npc = mutableNpc(context.state, actorId);
  if (npc === undefined) return;
  const current = bundle.actorStates.getById(npc.stateId);
  applyAll(current?.onExit ?? [], applier, events);
  if (npc.activeNodeId !== undefined) {
    applyAll([{ kind: 'exit-node', actorId }], applier, events);
  }
  events.push({ type: 'conversation-ended', actorId, reason });
  const ready = bundle.actors.getById(actorId)?.initialStateId ?? 'ready';
  applyAll(
    [{ kind: 'set-actor-state', actorId, stateId: ready }],
    applier,
    events,
  );
}

// A one-turn node that falls through to its catch-all ends with the
// conversation; the user decision for NPC-GAP-05 pins node-exited plus ready.
export function expireNode(
  context: TurnContext,
  actorId: string,
  dependencies: NpcDependencies,
  events: GameEvent[],
): void {
  const npc = mutableNpc(context.state, actorId);
  if (npc?.activeNodeId === undefined) return;
  applyAll([{ kind: 'exit-node', actorId }], dependencies.applier, events);
  events.push({ type: 'conversation-ended', actorId, reason: 'node expired' });
  const ready =
    context.bundle.actors.getById(actorId)?.initialStateId ?? 'ready';
  applyAll(
    [{ kind: 'set-actor-state', actorId, stateId: ready }],
    dependencies.applier,
    events,
  );
}
