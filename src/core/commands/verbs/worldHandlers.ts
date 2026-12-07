import { roomEntryLines } from '../../RoomText';
import type { TurnContext } from '../../TurnContext';
import { createWorld } from '../../World';
import { withArticle } from '../../displayNames';
import type { Effect } from '../../effects/Effect';
import { buildRoomSummary } from '../../locations/index';
import { isActorOutOfRoom } from '../../npcs/TopicSelection';
import { createConditionEvaluator } from '../../rules/ConditionEvaluator';
import type { Command } from '../Command';
import type { CommandHandler } from '../CommandHandler';
import { describeTarget, message } from './shared';

function describeRoom(context: TurnContext): Effect {
  const roomId = context.state.player.position.roomId;
  const room = context.bundle.rooms.getById(roomId);
  if (room === undefined) {
    return message('You see nothing special.');
  }
  const world =
    context.world ??
    createWorld({
      bundle: context.bundle,
      evaluator: createConditionEvaluator(),
      random: context.random,
    });
  const summary = buildRoomSummary({
    roomId,
    state: context.state,
    bundle: context.bundle,
    world,
  });
  const lines = roomEntryLines(summary);
  return {
    kind: 'message',
    text: lines.join('\n'),
    lines,
    roomDescription: true,
  };
}

// During a conversation this shows the actor's authored state description:
// the runtime session never overwrites stateId with an engine role.
export function examineHandler(
  command: Command,
  context: TurnContext,
): readonly Effect[] {
  return command.kind === 'examine'
    ? [describeTarget(context, command.targetId)]
    : [];
}

export function lookHandler(
  command: Command,
  context: TurnContext,
): readonly Effect[] {
  return command.kind === 'look' ? [describeRoom(context)] : [];
}

export function goHandler(
  command: Command,
  context: TurnContext,
): readonly Effect[] {
  if (command.kind !== 'go') return [];
  const roomId = context.state.player.position.roomId;
  const room = context.bundle.rooms.getById(roomId);
  const exit = room?.exits.find(
    (candidate) => candidate.direction === command.direction,
  );
  return [
    exit
      ? { kind: 'move-player', roomId: exit.targetRoomId, reason: 'go' }
      : message('You cannot go that way.'),
  ];
}

export function inventoryHandler(
  command: Command,
  context: TurnContext,
): readonly Effect[] {
  if (command.kind !== 'inventory') {
    return [];
  }
  // Catalogue names are authoritative and take their display article (§5.3);
  // unresolved IDs fall back to the raw ID, which is never given an article.
  const names: readonly string[] = context.state.player.inventory.map((id) => {
    const name = context.bundle.items.getById(id)?.name;
    return name === undefined ? id : withArticle(name);
  });
  return [message(`You are carrying ${names.join(', ') || 'nothing'}.`)];
}

export function scoreHandler(
  command: Command,
  context: TurnContext,
): readonly Effect[] {
  return command.kind === 'score'
    ? [message(`Your score is **${context.state.score}**.`)]
    : [];
}

// WR4-C1-FIX: an actor named by give/show but an item the resolver cannot see.
// Reuse the canonical room-absence test; emit one message and change no state.
export function unseenActorHandler(
  command: Command,
  context: TurnContext,
): readonly Effect[] {
  if (command.kind !== 'unseen-actor') return [];
  return [
    message(
      isActorOutOfRoom(context, createConditionEvaluator(), command.actorId)
        ? 'You cannot see that here.'
        : "I don't understand that.",
    ),
  ];
}

export function fixedMessage(text: string): CommandHandler {
  // The unknown handler honours a command-supplied in-voice reply (for example
  // the one-target unlock nudge); every other path keeps the fixed line.
  return (command) => [
    message(
      command.kind === 'unknown' && command.reply !== undefined
        ? command.reply
        : text,
    ),
  ];
}

export const UNKNOWN_COMMAND_MESSAGE =
  'Nothing here answers to that. Have a look around, or type help for the controls.';
