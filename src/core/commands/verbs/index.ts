// Canonical verb table (architecture.md §4, application-and-ui.md §5.1/§5.2).
// One handler per command kind; handlers return effects and never mutate state.
import { roomEntryLines } from '../../RoomText';
import type { TurnContext } from '../../TurnContext';
import type { Effect } from '../../effects/Effect';
import type { Command } from '../Command';
import type { CommandHandler } from '../CommandHandler';
import { helpText } from '../CommandTable';
import { itemVisibility } from '../ItemVisibility';
import { isActorOutOfRoom } from '../../npcs/TopicSelection';
import { createConditionEvaluator } from '../../rules/ConditionEvaluator';
import { withArticle } from '../../displayNames';
import { npcHandler } from './npcHandlers';
import {
  describeScenery,
  GENERIC_TAKE_REFUSAL,
  isSceneryVisible,
  type PutInteractionOutcome,
  putInteraction,
  sceneryDisplayName,
  takeInteraction,
  useInteraction,
} from '../InteractionRules';
import {
  isItemRequiredByUnsolvedPuzzle,
  PROTECTED_ITEM_REFUSAL,
} from '../PuzzleItemProtection';

function message(text: string): Effect {
  return { kind: 'message', text };
}

function visibleOwners(context: TurnContext): ReadonlySet<string> {
  return itemVisibility.visibleInRoom(context.state, context.bundle);
}

// A visible, open, non-portable item is a fixture holding other items. The
// open flag is the canonical container state (§5.1); a closed or scenery
// target still gets the generic put line. Its bundle name is the only source
// for player-facing wording (§5.1/§5.2).
function visibleContainerName(
  context: TurnContext,
  targetId: string,
): string | undefined {
  const item = context.bundle.items.getById(targetId);
  return item?.portable === false &&
    context.state.flags[`container-open:${targetId}`] === true &&
    visibleOwners(context).has(targetId)
    ? item.name
    : undefined;
}

interface ContainerOwner {
  readonly ownerId: string;
  readonly name: string;
}

function visibleContainerOwner(
  context: TurnContext,
  itemId: string,
): ContainerOwner | undefined {
  const ownerId = itemVisibility.ownerOf(context.state, itemId);
  if (ownerId === undefined) return;
  const name = visibleContainerName(context, ownerId);
  return name === undefined ? undefined : { ownerId, name };
}

function isVisible(context: TurnContext, targetId: string): boolean {
  return visibleOwners(context).has(targetId);
}

function hasItem(context: TurnContext, itemId: string): boolean {
  return context.state.player.inventory.includes(itemId);
}

// Doors and containers use the documented kebab-case flag prefixes. The choice
// is derived from the content definition, never from a hard-coded object ID.
function flagPrefix(context: TurnContext, targetId: string): string {
  const item = context.bundle.items.getById(targetId);
  const names: readonly string[] = item
    ? [item.name, ...item.aliases]
    : [targetId];
  return names.some((name) => name.toLowerCase().includes('door'))
    ? 'door'
    : 'container';
}

function isUnlocked(context: TurnContext, targetId: string): boolean {
  const prefix = flagPrefix(context, targetId);
  return context.state.flags[`${prefix}-unlocked:${targetId}`] === true;
}

// §5.1: only a door or container answers to open/close. A door is named as
// one; a container is known by its documented flags or by the items it owns
// (a non-portable fixture holding contents, or another item's declared start).
// A plain fixture is not openable, so it answers with its ordinary description
// instead of a false lock. No content ID is hard-coded here.
function isOpenable(context: TurnContext, targetId: string): boolean {
  if (flagPrefix(context, targetId) === 'door') return true;
  const flags = context.state.flags;
  if (
    flags[`container-open:${targetId}`] !== undefined ||
    flags[`container-unlocked:${targetId}`] !== undefined
  ) {
    return true;
  }
  if (context.bundle.items.getById(targetId)?.portable !== false) return false;
  if ((context.state.rooms[targetId]?.inventory.length ?? 0) > 0) return true;
  return context.bundle.items.all.some(
    (candidate) => candidate.initialRoom === targetId,
  );
}

function describeRoom(context: TurnContext): Effect {
  const roomId = context.state.player.position.roomId;
  const room = context.bundle.rooms.getById(roomId);
  if (room === undefined) {
    return message('You see nothing special.');
  }
  return {
    kind: 'message',
    text: roomEntryLines({
      title: room.title,
      description: room.description,
      exits: room.exits.map((exit) => exit.direction),
    }).join('\n'),
    roomDescription: true,
  };
}

function describeTarget(context: TurnContext, targetId: string): Effect {
  const item = context.bundle.items.getById(targetId);
  const actor = context.bundle.actors.getById(targetId);
  if (item === undefined && actor !== undefined) {
    const stateId = context.state.npcs[targetId]?.stateId;
    const description =
      stateId === undefined
        ? undefined
        : context.bundle.actorStates.getById(stateId)?.stateDesc;
    if (description !== undefined) return message(description);
  }
  const description =
    item?.description ??
    actor?.aliases[0] ??
    describeScenery(context, targetId);
  const text = description ?? 'You see nothing special.';
  const container = visibleContainerOwner(context, targetId);
  return message(
    container === undefined ? text : `${text} It is in the ${container.name}.`,
  );
}

// §5.1: opening a container fixture reveals its held item names, in stored
// order, on the canonical open line. Each resolved bundle name is wrapped in
// engine-authored Markdown bold; an ID with no definition, or with a blank
// name, is dropped so no internal ID can reach the player-facing line.
function openResultText(
  context: TurnContext,
  targetId: string,
  prefix: string,
): string {
  const line = 'You open it.';
  if (prefix !== 'container') return line;
  const item = context.bundle.items.getById(targetId);
  if (item?.portable !== false) return line;
  const names = (context.state.rooms[targetId]?.inventory ?? []).flatMap(
    (heldId) => {
      const name = context.bundle.items.getById(heldId)?.name;
      return name !== undefined && name.trim().length > 0 ? [name] : [];
    },
  );
  const boldNames = names.map((name) => `**${name}**`);
  return boldNames.length === 0
    ? line
    : `${line} Inside: ${boldNames.join(', ')}.`;
}

function openOrClose(
  command: Command,
  context: TurnContext,
  shouldOpen: boolean,
): readonly Effect[] {
  if (command.kind !== 'open' && command.kind !== 'close') return [];
  const targetId = command.targetId;
  if (!isVisible(context, targetId)) {
    return [message('You cannot see that here.')];
  }
  if (!isOpenable(context, targetId)) {
    return [describeTarget(context, targetId)];
  }
  if (!isUnlocked(context, targetId)) {
    return [message('It is locked.')];
  }
  const prefix = flagPrefix(context, targetId);
  const actionFlag = `${prefix}-open:${targetId}`;
  const current = context.state.flags[actionFlag];
  // §5.1: the target must not already be in the requested state. An absent
  // flag records no state, so only an explicit value counts as already done.
  if (shouldOpen && current === true) {
    return [message('It is already open.')];
  }
  if (!shouldOpen && current === false) {
    return [message('It is already closed.')];
  }
  return [
    { kind: 'set-flag', flag: actionFlag, value: shouldOpen },
    message(
      shouldOpen ? openResultText(context, targetId, prefix) : 'You close it.',
    ),
  ];
}

function unlockHandler(
  command: Command,
  context: TurnContext,
): readonly Effect[] {
  if (command.kind !== 'unlock') return [];
  // application-and-ui.md §5.1: a fixed fixture offered as the key-like item cannot
  // be carried. Point at the portable tool instead of claiming it is missing,
  // and leave the whole state untouched.
  const itemDefinition = context.bundle.items.getById(command.itemId);
  const targetDefinition = context.bundle.items.getById(command.targetId);
  if (
    itemDefinition?.portable === false &&
    targetDefinition?.portable === true
  ) {
    const item = itemDefinition?.name ?? command.itemId;
    const target = targetDefinition?.name ?? command.targetId;
    return [
      message(
        `The ${item} stays in place. Turn its lock with the ${target} instead.`,
      ),
    ];
  }
  if (!hasItem(context, command.itemId)) {
    // application-and-ui.md §5.1: name the missing key and its lock rather than
    // falsely claiming the carried object is absent.
    const item =
      context.bundle.items.getById(command.itemId)?.name ?? command.itemId;
    const target =
      context.bundle.items.getById(command.targetId)?.name ??
      sceneryDisplayName(context, command.targetId) ??
      command.targetId;
    return [
      message(
        `You need the ${item} in hand before it will turn in the ${target}.`,
      ),
    ];
  }
  if (!isVisible(context, command.targetId)) {
    return [message('You cannot see that here.')];
  }
  if (isUnlocked(context, command.targetId)) {
    // application-and-ui.md §5.2: an unlock of an already-unlocked target is a
    // no-op — one fixed already-unlocked line, no flag write, no state change.
    return [message('It is already unlocked.')];
  }
  const prefix = flagPrefix(context, command.targetId);
  return [
    {
      kind: 'set-flag',
      flag: `${prefix}-unlocked:${command.targetId}`,
      value: true,
    },
    // application-and-ui.md §5.2: the success line is the unlock TARGET's
    // authored `unlockText` when present, otherwise the fixed fallback line.
    message(targetDefinition?.unlockText ?? 'You unlock it.'),
  ];
}

function putResultText(
  itemName: string | undefined,
  containerName: string | undefined,
): string {
  return itemName === undefined || containerName === undefined
    ? 'You put it down.'
    : `You put ${withArticle(itemName)} in the ${containerName}.`;
}

// A destructive put consumes the item, so the item must be carried first.
export const CARRYING_PUT_REFUSAL =
  'You can only put in what you are carrying.';

// A destructive row consumes the item, so it must be carried and must not
// still be wanted by an unsolved puzzle. An unmatched put keeps the puzzle
// protection too (puzzles.md §2); a matched non-destructive row is the intended
// way to use an item, so it keeps its authored reply.
function putRefusal(
  command: Extract<Command, { kind: 'put' }>,
  context: TurnContext,
  outcome: PutInteractionOutcome,
): readonly Effect[] | undefined {
  if (outcome.isDestructive) {
    if (!hasItem(context, command.itemId)) {
      return [message(CARRYING_PUT_REFUSAL)];
    }
  } else if (outcome.matched) {
    return undefined;
  }
  return isItemRequiredByUnsolvedPuzzle(context, command.itemId)
    ? [message(PROTECTED_ITEM_REFUSAL)]
    : undefined;
}

function putHandler(command: Command, context: TurnContext): readonly Effect[] {
  if (command.kind !== 'put') return [];
  // Fixtures and items in the room are reachable sources as well as carried
  // ones (walkthrough.md §8.6 P1/P5/P9/P10).
  const item = context.bundle.items.getById(command.itemId);
  const canReach =
    item === undefined
      ? isSceneryVisible(context, command.itemId)
      : isVisible(context, command.itemId);
  if (!canReach) {
    return [message('You are not carrying that.')];
  }
  const fromOwnerId = hasItem(context, command.itemId)
    ? 'player'
    : context.state.player.position.roomId;
  if (
    !isVisible(context, command.targetId) &&
    !isSceneryVisible(context, command.targetId)
  ) {
    return [message('You cannot see that here.')];
  }
  const outcome = putInteraction(command, context);
  const refusal = putRefusal(command, context, outcome);
  if (refusal !== undefined) return refusal;
  // storage-schema.md §3.3: transfer-item owner keys are 'player', actor IDs
  // or room IDs. Scenery and authored item fixtures are interaction targets,
  // not room catalogue entries, so a put onto either belongs to the room it
  // stands in. A plain item target (for example a container) keeps its ID.
  const toOwnerId =
    outcome.matched || isSceneryVisible(context, command.targetId)
      ? context.state.player.position.roomId
      : command.targetId;
  const containerName = visibleContainerName(context, command.targetId);
  const itemName = item?.name;
  const transfer: readonly Effect[] = outcome.isDestructive
    ? []
    : [
        {
          kind: 'transfer-item',
          itemId: command.itemId,
          fromOwnerId,
          toOwnerId,
        },
      ];
  return [
    ...transfer,
    ...outcome.effects,
    ...(outcome.matched
      ? []
      : [message(putResultText(itemName, containerName))]),
  ];
}

function useHandler(command: Command, context: TurnContext): readonly Effect[] {
  if (command.kind !== 'use') return [];
  const item = context.bundle.items.getById(command.itemId);
  const canReach =
    item === undefined
      ? isSceneryVisible(context, command.itemId)
      : isVisible(context, command.itemId);
  if (!canReach) return [message('You are not carrying that.')];
  if (
    command.targetId !== undefined &&
    !isVisible(context, command.targetId) &&
    !isSceneryVisible(context, command.targetId)
  ) {
    return [message('You cannot see that here.')];
  }
  return (
    useInteraction(command, context) ?? [
      message('That does not fit the mechanism here.'),
    ]
  );
}

// During a conversation this shows the actor's authored state description:
// the runtime session never overwrites stateId with an engine role.
function examineHandler(
  command: Command,
  context: TurnContext,
): readonly Effect[] {
  return command.kind === 'examine'
    ? [describeTarget(context, command.targetId)]
    : [];
}

function goHandler(command: Command, context: TurnContext): readonly Effect[] {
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

type TakeGate =
  | { readonly refusal: readonly Effect[] }
  | { readonly claim: readonly Effect[] };

// The take-only preconditions and the one-course claim, in documented order:
// portability, already carried, visibility, then the group flag. A refusal is
// in-voice feedback and changes no state.
function takeGate(
  command: Extract<Command, { kind: 'take' }>,
  context: TurnContext,
): TakeGate {
  const item = context.bundle.items.getById(command.itemId);
  if (item?.portable === false) {
    return { refusal: [message(item.refusalText || GENERIC_TAKE_REFUSAL)] };
  }
  // A second take of a held item must give new information (areas.md N5)
  // without another transfer.
  if (hasItem(context, command.itemId)) {
    const name = item?.name ?? command.itemId;
    return {
      refusal: [
        message(
          `You already have ${withArticle(name)} with you. Check your inventory or try using it.`,
        ),
      ],
    };
  }
  // §5.2: hidden fixture contents are not a visible source for take.
  if (!isVisible(context, command.itemId)) {
    return { refusal: [message('You cannot see that here.')] };
  }
  // The one-course group refuses before any transfer, so a blocked dish keeps
  // its owner and the group flag.
  const take = takeInteraction(command, context);
  if (take?.blocked !== undefined) return { refusal: [message(take.blocked)] };
  return {
    claim:
      take?.groupFlag === undefined
        ? []
        : [{ kind: 'set-flag', flag: take.groupFlag, value: true }],
  };
}

function takeHandler(
  command: Command,
  context: TurnContext,
): readonly Effect[] {
  if (command.kind !== 'take' && command.kind !== 'drop') return [];
  // Only `take` is gated by portability; `drop` shares this handler but must
  // always hand the item back to the room.
  let claim: readonly Effect[] = [];
  if (command.kind === 'take') {
    const gate = takeGate(command, context);
    if ('refusal' in gate) return gate.refusal;
    claim = gate.claim;
  }
  // A block placed in a fixture is owned by that fixture, not by the room.
  // Name the real source so the transfer removes it from the one owner it has.
  const container =
    command.kind === 'take'
      ? visibleContainerOwner(context, command.itemId)
      : undefined;
  if (container !== undefined) {
    const name =
      context.bundle.items.getById(command.itemId)?.name ?? command.itemId;
    return [
      {
        kind: 'transfer-item',
        itemId: command.itemId,
        fromOwnerId: container.ownerId,
        toOwnerId: 'player',
      },
      ...claim,
      message(`You take ${withArticle(name)} from the ${container.name}.`),
    ];
  }
  // A closed fixture's contents are still owned by that fixture in state;
  // fall back to the room only when no owner is recorded. `drop` keeps its
  // player -> room transfer unchanged.
  const from =
    command.kind === 'take'
      ? (itemVisibility.ownerOf(context.state, command.itemId) ??
        context.state.player.position.roomId)
      : 'player';
  const to =
    command.kind === 'take' ? 'player' : context.state.player.position.roomId;
  return [
    {
      kind: 'transfer-item',
      itemId: command.itemId,
      fromOwnerId: from,
      toOwnerId: to,
    },
    ...claim,
    message(command.kind === 'take' ? 'Taken.' : 'Dropped.'),
  ];
}

export const UNKNOWN_COMMAND_MESSAGE =
  'Nothing here answers to that. Have a look around, or type help for the controls.';

function fixedMessage(text: string): CommandHandler {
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

function lookHandler(
  command: Command,
  context: TurnContext,
): readonly Effect[] {
  return command.kind === 'look' ? [describeRoom(context)] : [];
}

function inventoryHandler(
  command: Command,
  context: TurnContext,
): readonly Effect[] {
  if (command.kind !== 'inventory') {
    return [];
  }
  // Catalogue names are authoritative; unresolved IDs fall back to the raw ID.
  const names: readonly string[] = context.state.player.inventory.map(
    (id) => context.bundle.items.getById(id)?.name ?? id,
  );
  return [message(`You are carrying ${names.join(', ') || 'nothing'}.`)];
}

function scoreHandler(
  command: Command,
  context: TurnContext,
): readonly Effect[] {
  return command.kind === 'score'
    ? [message(`Your score is **${context.state.score}**.`)]
    : [];
}

// WR4-C1-FIX: an actor named by give/show but an item the resolver cannot see.
// Reuse the canonical room-absence test; emit one message and change no state.
function unseenActorHandler(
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

const HANDLERS: { readonly [K in Command['kind']]: CommandHandler } = {
  go: goHandler,
  take: takeHandler,
  drop: takeHandler,
  use: useHandler,
  examine: examineHandler,
  open: (command, context) => openOrClose(command, context, true),
  close: (command, context) => openOrClose(command, context, false),
  unlock: unlockHandler,
  put: putHandler,
  look: lookHandler,
  inventory: inventoryHandler,
  score: scoreHandler,
  help: () => [message(helpText())],
  unknown: fixedMessage(UNKNOWN_COMMAND_MESSAGE),
  'talk-to': npcHandler,
  give: npcHandler,
  show: npcHandler,
  'unseen-actor': unseenActorHandler,
  bye: npcHandler,
  // A panel index choice is delivered by the DialogueSystem turn, like the
  // other NPC commands. This precondition handler adds nothing.
  'select-topic': npcHandler,
  // Quiz answers and hint requests are delivered by their domain systems
  // (`QuizSystem.handle` in phase 3 and `HintSystem.react` in phase 4).
  answer: () => [],
  hint: () => [],
};

function handlerFor(command: Command): CommandHandler | undefined {
  return HANDLERS[command.kind];
}

// The seam loader verifies the export is callable and invokes its named method.
export const getCommandHandler = Object.assign(handlerFor, {
  getCommandHandler: handlerFor,
});
