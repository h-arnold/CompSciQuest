// Phase-4 seam from application-and-ui.md §8 / shared-rules.md §2. The real
// NPC reaction: it ends a conversation when the player leaves the room, and it
// owns the conversational turn (implicit start, topic, effects, farewell).
// It applies effects through the injected applier and never emits to a bus.
import type { GameEvent } from '../events/GameEvent';
import type { TurnContext } from '../TurnContext';
import {
  conversationOf,
  createNpcTopicResolver,
  endConversation,
  handleConversationTopic,
  handleIdleTopic,
  hasHandledNpcTurn,
  isLeavingRoom,
  startConversation,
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
    case 'give':
    case 'show': {
      return command.actorId;
    }
    case 'select-topic': {
      // A panel choice names the speaker through the runtime session.
      return conversationOf(context.state)?.actorId;
    }
    default: {
      return undefined;
    }
  }
}

function hasItem(context: TurnContext, itemId: string): boolean {
  return context.state.player.inventory.includes(itemId);
}

// The runtime session owns the single ConversationView. Addressing another
// actor ends the first session before the new one opens (npcs.md §4 step 1).
function endOtherConversations(
  context: TurnContext,
  actorId: string,
  events: GameEvent[],
): void {
  const speakingId = conversationOf(context.state)?.actorId;
  if (speakingId !== undefined && speakingId !== actorId) {
    endConversation(context, speakingId, 'another actor was addressed', events);
  }
}

function farewell(
  context: TurnContext,
  dependencies: NpcDependencies,
  events: GameEvent[],
): void {
  const actorId = conversationOf(context.state)?.actorId;
  if (actorId === undefined) return;
  const acknowledgement = dependencies.applier.apply({
    kind: 'message',
    text: 'Goodbye.',
  });
  events.push(...acknowledgement);
  endConversation(context, actorId, 'said goodbye', events);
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
        const actorId = conversationOf(context.state)?.actorId;
        if (actorId !== undefined) {
          endConversation(context, actorId, 'left the room', events);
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
      if (context.state.npcs[actorId] === undefined) return events;
      endOtherConversations(context, actorId, events);
      if (conversationOf(context.state)?.actorId !== actorId) {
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
