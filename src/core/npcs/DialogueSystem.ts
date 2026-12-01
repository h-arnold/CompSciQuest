// Phase-4 seam from application-and-ui.md §8 / shared-rules.md §2. The real
// NPC reaction: it ends a conversation when the player leaves the room, and it
// owns the conversational turn (implicit start, topic, effects, farewell).
// It applies effects through the injected applier and never emits to a bus.
import type { GameEvent } from '../events/GameEvent';
import type { TurnContext } from '../TurnContext';
import {
  createNpcTopicResolver,
  endConversation,
  handleConversationTopic,
  handleIdleTopic,
  hasHandledNpcTurn,
  isLeavingRoom,
  speakingActorIds,
  startConversation,
  TALKING_STATE,
} from './ConversationFlow';
import type { NpcDependencies } from './NpcDependencies';

export interface DialogueSystem {
  react(
    context: TurnContext,
    events: readonly GameEvent[],
  ): readonly GameEvent[];
}

function actorIdOf(context: TurnContext): string | undefined {
  const command = context.command;
  switch (command.kind) {
    case 'talk-to':
    case 'ask':
    case 'tell':
    case 'give':
    case 'show': {
      return command.actorId;
    }
    case 'select-topic': {
      // A panel choice names the speaker by position, not by actor id.
      return speakingActorIds(context.state)[0];
    }
    default: {
      return undefined;
    }
  }
}

function hasItem(context: TurnContext, itemId: string): boolean {
  return context.state.player.inventory.includes(itemId);
}

// The addressed actor owns the single ConversationView, so any other speaker
// exits before the new conversation starts (npcs.md §4 step 1).
function endOtherConversations(
  context: TurnContext,
  actorId: string,
  dependencies: NpcDependencies,
  events: GameEvent[],
): void {
  for (const speakingId of speakingActorIds(context.state)) {
    if (speakingId !== actorId) {
      endConversation(
        context,
        speakingId,
        'another actor was addressed',
        dependencies,
        events,
      );
    }
  }
}

function farewell(
  context: TurnContext,
  dependencies: NpcDependencies,
  events: GameEvent[],
): void {
  const speaking = speakingActorIds(context.state);
  if (speaking.length === 0) return;
  const acknowledgement = dependencies.applier.apply({
    kind: 'message',
    text: 'Goodbye.',
  });
  for (const event of acknowledgement) events.push(event);
  for (const actorId of speaking) {
    endConversation(context, actorId, 'said goodbye', dependencies, events);
  }
}

export function createDialogueSystem(
  dependencies: NpcDependencies,
): DialogueSystem {
  const resolver = createNpcTopicResolver(dependencies);
  return {
    react(context, bufferedEvents): readonly GameEvent[] {
      if (hasHandledNpcTurn(bufferedEvents)) return [];
      const events: GameEvent[] = [];
      const command = context.command;

      if (isLeavingRoom(command, bufferedEvents)) {
        for (const actorId of speakingActorIds(context.state)) {
          endConversation(
            context,
            actorId,
            'left the room',
            dependencies,
            events,
          );
        }
        return events;
      }

      if (command.kind === 'bye') {
        farewell(context, dependencies, events);
        return events;
      }

      const actorId = actorIdOf(context);
      if (actorId === undefined) return events;
      if (
        (command.kind === 'give' || command.kind === 'show') &&
        !hasItem(context, command.itemId)
      ) {
        return events;
      }
      const npc = context.state.npcs[actorId];
      if (npc === undefined) return events;
      endOtherConversations(context, actorId, dependencies, events);
      if (npc.stateId !== TALKING_STATE) {
        startConversation(context, actorId, dependencies, events);
      }
      if (command.kind === 'talk-to') {
        handleIdleTopic(context, actorId, dependencies, events);
      } else {
        handleConversationTopic(
          context,
          actorId,
          dependencies,
          resolver,
          events,
        );
      }
      return events;
    },
  };
}
