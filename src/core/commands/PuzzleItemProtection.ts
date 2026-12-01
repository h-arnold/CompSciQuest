// An item still required by an unsolved puzzle is protected from put, give and
// show (puzzles.md §2). The protected set is derived at read time from the live
// puzzle phase and the interaction flags for the item, so no item ID is listed
// here and authored transfer effects on topics continue to work.
import type { Condition } from '../rules/Condition';
import type { TurnContext } from '../TurnContext';
import { interactionFlagsForItem } from './InteractionRules';

export const PROTECTED_ITEM_REFUSAL =
  'That is still needed for something unfinished here.';

function requiredFlags(condition: Condition, into: Set<string>): void {
  if (condition.kind === 'flag-set') {
    into.add(condition.flag);
    return;
  }
  if (condition.kind === 'all' || condition.kind === 'any') {
    for (const child of condition.of) requiredFlags(child, into);
    return;
  }
  if (condition.kind === 'not') requiredFlags(condition.of, into);
}

export function isItemRequiredByUnsolvedPuzzle(
  context: TurnContext,
  itemId: string,
): boolean {
  const needed = new Set<string>();
  for (const puzzle of context.bundle.puzzles.all) {
    if (context.state.puzzles[puzzle.id]?.phase === 'solved') continue;
    for (const requirement of puzzle.requirements) {
      requiredFlags(requirement, needed);
    }
  }
  return needed.size === 0
    ? false
    : interactionFlagsForItem(context, itemId).some((flag) => needed.has(flag));
}
