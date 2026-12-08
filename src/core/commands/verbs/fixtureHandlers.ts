import type { TurnContext } from '../../TurnContext';
import { withArticle, withArticleSentence } from '../../displayNames';
import type { Effect } from '../../effects/Effect';
import type { Command } from '../Command';
import { targetDisplayName } from '../InteractionRules';
import { resolveItemText } from '../ItemText';
import {
  describeTarget,
  flagPrefix,
  hasItem,
  isOpenable,
  isUnlocked,
  isVisible,
  message,
} from './shared';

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

export function openOrClose(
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

export function unlockHandler(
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
        `${withArticleSentence(item)} stays in place. Turn its lock with ${withArticle(target)} instead.`,
      ),
    ];
  }
  if (!hasItem(context, command.itemId)) {
    // application-and-ui.md §5.1: name the missing key and its lock rather than
    // falsely claiming the carried object is absent.
    const item =
      context.bundle.items.getById(command.itemId)?.name ?? command.itemId;
    const target = targetDisplayName(context, command.targetId);
    return [
      message(
        `You need ${withArticle(item)} in hand before it will turn in ${withArticle(target)}.`,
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
  const unlockText =
    targetDefinition === undefined
      ? undefined
      : resolveItemText(targetDefinition, context).unlockText;
  return [
    {
      kind: 'set-flag',
      flag: `${prefix}-unlocked:${command.targetId}`,
      value: true,
    },
    // application-and-ui.md §5.2: the success line is the unlock TARGET's
    // authored `unlockText` when present, otherwise the fixed fallback line.
    message(unlockText ?? 'You unlock it.'),
  ];
}
