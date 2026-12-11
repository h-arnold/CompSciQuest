import type { TurnContext } from '../../TurnContext';
import { withArticle } from '../../displayNames';
import type { Effect } from '../../effects/Effect';
import type { Command } from '../Command';
import {
  GENERIC_TAKE_REFUSAL,
  isSceneryVisible,
  type PutInteractionOutcome,
  putInteraction,
  takeInteraction,
  targetDisplayName,
  useInteraction,
} from '../InteractionRules';
import { resolveItemText } from '../ItemText';
import { itemVisibility } from '../ItemVisibility';
import {
  isItemRequiredByUnsolvedPuzzle,
  PROTECTED_ITEM_REFUSAL,
} from '../PuzzleItemProtection';
import {
  hasItem,
  isVisible,
  message,
  visibleContainerName,
  visibleContainerOwner,
} from './shared';

function putResultText(
  itemName: string | undefined,
  containerName: string | undefined,
): string {
  return itemName === undefined || containerName === undefined
    ? 'You put it down.'
    : `You put ${withArticle(itemName)} in ${withArticle(containerName)}.`;
}

// A destructive put consumes the item, so the item must be carried first.
export const CARRYING_PUT_REFUSAL =
  'You can only put in what you are carrying.';

// A destructive row consumes the item, so it must be carried and must not
// still be wanted by an unsolved puzzle. An unmatched put keeps the puzzle
// protection too (puzzles.md §2); a matched non-destructive row is the intended
// way to use the put item, so it keeps its authored reply, but every other item
// the row takes from the player is guarded as well.
function putRefusal(
  command: Extract<Command, { kind: 'put' }>,
  context: TurnContext,
  outcome: PutInteractionOutcome,
): readonly Effect[] | undefined {
  if (outcome.isDestructive && !hasItem(context, command.itemId)) {
    return [message(CARRYING_PUT_REFUSAL)];
  }
  const guarded = outcome.matched ? outcome.affectedItemIds : [command.itemId];
  // The destructive row consumes the put item even when no effect names it.
  const itemIds = outcome.isDestructive
    ? [command.itemId, ...guarded]
    : guarded;
  return itemIds.some((itemId) =>
    isItemRequiredByUnsolvedPuzzle(context, itemId),
  )
    ? [message(PROTECTED_ITEM_REFUSAL)]
    : undefined;
}

// The put gate as one predicate for read-only callers: the interaction must
// not be refused by the same gate the handler applies, including the
// carried-item and puzzle-protection refusals.
export function isPutAllowed(
  command: Extract<Command, { kind: 'put' }>,
  context: TurnContext,
): boolean {
  return (
    putRefusal(command, context, putInteraction(command, context)) === undefined
  );
}

export function putHandler(
  command: Command,
  context: TurnContext,
): readonly Effect[] {
  if (command.kind !== 'put') return [];
  // Fixtures and items in the room are reachable sources as well as carried
  // ones.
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

// parser-prose-surface.md §4: a `use` on a pair the PUT path would accept is a
// wrong verb, not a broken mechanism. The PUT is never executed; the nudge only
// names the working verb. The PUT's own preconditions decide: putInteraction()
// must match a row and putRefusal() must not refuse. A matched non-destructive
// row nudges even while an unsolved puzzle still needs the item, because `put`
// succeeds there; a destructive uncarried row still refuses (P-27).
function putNudge(
  command: Extract<Command, { kind: 'use' }>,
  context: TurnContext,
): Effect | undefined {
  if (command.targetId === undefined) return undefined;
  const putCommand: Extract<Command, { kind: 'put' }> = {
    kind: 'put',
    itemId: command.itemId,
    targetId: command.targetId,
  };
  const outcome = putInteraction(putCommand, context);
  if (!outcome.matched) return undefined;
  if (putRefusal(putCommand, context, outcome) !== undefined) return undefined;
  const itemName = targetDisplayName(context, command.itemId);
  const targetName = targetDisplayName(context, command.targetId);
  return message(
    `That does not fit as a use. Put ${itemName} on ${targetName} instead.`,
  );
}

export function useHandler(
  command: Command,
  context: TurnContext,
): readonly Effect[] {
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
  const effects = useInteraction(command, context);
  if (effects !== undefined) return effects;
  return [
    putNudge(command, context) ??
      message('That does not fit the mechanism here.'),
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
    const resolved = resolveItemText(item, context);
    return { refusal: [message(resolved.refusalText ?? GENERIC_TAKE_REFUSAL)] };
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

export function takeHandler(
  command: Command,
  context: TurnContext,
): readonly Effect[] {
  if (command.kind !== 'take' && command.kind !== 'drop') return [];
  // parser-prose-surface.md §5: neither take nor drop can act on room scenery.
  // One fixed in-voice line answers both, before any transfer or flag claim.
  if (isSceneryVisible(context, command.itemId)) {
    return [message('That is part of the room. It stays where it is.')];
  }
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
      message(
        `You take ${withArticle(name)} from ${withArticle(container.name)}.`,
      ),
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
