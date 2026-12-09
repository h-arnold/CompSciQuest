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
// open flag is the canonical container state (§5.1); a closed or scenery
// target still gets the generic put line. Its bundle name is the only source
// for player-facing wording (§5.1/§5.2).
export function visibleContainerName(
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

// Doors and containers use the documented kebab-case flag prefixes. The choice
// is derived from the content definition, never from a hard-coded object ID.
export function flagPrefix(context: TurnContext, targetId: string): string {
  const item = context.bundle.items.getById(targetId);
  const names: readonly string[] = item
    ? [item.name, ...item.aliases.map((alias) => alias.name)]
    : [targetId];
  return names.some((name) => name.toLowerCase().includes('door'))
    ? 'door'
    : 'container';
}

export function isUnlocked(context: TurnContext, targetId: string): boolean {
  const prefix = flagPrefix(context, targetId);
  return context.state.flags[`${prefix}-unlocked:${targetId}`] === true;
}

// §5.1: only a door or container answers to open/close. A door is named as
// one; a container is known by its documented flags or by the items it owns
// (a non-portable fixture holding contents, or another item's declared start).
// A plain fixture is not openable, so it answers with its ordinary description
// instead of a false lock. No content ID is hard-coded here.
export function isOpenable(context: TurnContext, targetId: string): boolean {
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
