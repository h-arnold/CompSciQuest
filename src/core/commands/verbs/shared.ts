import type { TurnContext } from '../../TurnContext';
import { withArticle } from '../../displayNames';
import type { Effect } from '../../effects/Effect';
import { describeScenery } from '../InteractionRules';
import { resolveItemText } from '../ItemText';
import { itemVisibility } from '../ItemVisibility';

export function message(text: string): Effect {
  return { kind: 'message', text };
}

function visibleOwners(context: TurnContext): ReadonlySet<string> {
  return itemVisibility.visibleInRoom(context.state, context.bundle);
}

// A visible, open, non-portable item is a fixture holding other items. The
// open flag is the canonical fixture state (§5.1); a closed or scenery target
// still gets the generic put line. Its bundle name is the only source for
// player-facing wording (§5.1/§5.2).
export function visibleContainerName(
  context: TurnContext,
  targetId: string,
): string | undefined {
  const item = context.bundle.items.getById(targetId);
  return item?.portable === false &&
    context.state.flags[`open:${targetId}`] === true &&
    visibleOwners(context).has(targetId)
    ? item.name
    : undefined;
}

interface ContainerOwner {
  readonly ownerId: string;
  readonly name: string;
}

export function visibleContainerOwner(
  context: TurnContext,
  itemId: string,
): ContainerOwner | undefined {
  const ownerId = itemVisibility.ownerOf(context.state, itemId);
  if (ownerId === undefined) return;
  const name = visibleContainerName(context, ownerId);
  return name === undefined ? undefined : { ownerId, name };
}

export function isVisible(context: TurnContext, targetId: string): boolean {
  return visibleOwners(context).has(targetId);
}

export function hasItem(context: TurnContext, itemId: string): boolean {
  return context.state.player.inventory.includes(itemId);
}

// §5.1: the fixture kind comes from the item card, never from a name or alias.
export function fixtureOf(
  context: TurnContext,
  targetId: string,
): 'door' | 'container' | undefined {
  return context.bundle.items.getById(targetId)?.fixture;
}

// §5.1/§2.2: a non-lockable fixture is always unlocked, even when authored
// `locked: true`; otherwise the unified `unlocked:<id>` flag decides.
export function isUnlocked(context: TurnContext, targetId: string): boolean {
  return (
    context.bundle.items.getById(targetId)?.lockable === false ||
    context.state.flags[`unlocked:${targetId}`] === true
  );
}

// §5.1: only an explicit fixture or a live contents owner answers to
// open/close. A door-named item with neither is not openable and answers with
// its ordinary description instead of a false lock; an authored `initialRoom`
// is a start, not current ownership, so it never makes an item openable. No
// content ID is hard-coded here.
export function isOpenable(context: TurnContext, targetId: string): boolean {
  return (
    fixtureOf(context, targetId) !== undefined ||
    (context.state.rooms[targetId]?.inventory.length ?? 0) > 0
  );
}

export function describeTarget(context: TurnContext, targetId: string): Effect {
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
    item === undefined
      ? (actor?.aliases[0]?.name ?? describeScenery(context, targetId))
      : resolveItemText(item, context).description;
  const text = description ?? 'You see nothing special.';
  const container = visibleContainerOwner(context, targetId);
  return message(
    container === undefined
      ? text
      : `${text} It is in ${withArticle(container.name)}.`,
  );
}
