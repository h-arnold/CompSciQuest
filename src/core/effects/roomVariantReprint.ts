// A flag that selects a variant of the player's current room description
// reprints that room's text (first-steps-guidance.md §Content: room guidance
// blocks; application-and-ui.md §6.1). The reprint is the message `look` emits
// for the post-effect state, so the transcript shape keeps one owner.
import type { ContentBundle } from '../../content/ContentBundle';
import { variantsOf } from '../../content/ConditionalText';
import { lookHandler } from '../commands/verbs/worldHandlers';
import type { GameState } from '../GameState';
import type { Condition } from '../rules/Condition';
import { neutralContext } from '../rules/ConditionContext';
import type { World } from '../World';
import type { Effect } from './Effect';

// shared-rules.md §3: a condition consumes a flag when a flag-set naming it
// occurs at any depth, including inside all, any and not.
function doesConditionUseFlag(condition: Condition, flag: string): boolean {
  if (condition.kind === 'flag-set') return condition.flag === flag;
  if (condition.kind === 'all' || condition.kind === 'any') {
    return condition.of.some((child) => doesConditionUseFlag(child, flag));
  }
  return condition.kind === 'not' && doesConditionUseFlag(condition.of, flag);
}

// Returns the canonical room-description message effect, or undefined when the
// changed flag is not consumed by the current room. `look` is the one builder
// for that effect; the neutral context keeps the evaluation turn-free and the
// injected world is the one already bound to this turn.
export function roomVariantReprint(
  state: GameState,
  flag: string,
  bundle: ContentBundle | undefined,
  world: World | undefined,
): Effect | undefined {
  const room = bundle?.rooms.getById(state.player.position.roomId);
  const selectsVariant =
    room !== undefined &&
    variantsOf(room.description).some((variant) =>
      doesConditionUseFlag(variant.when, flag),
    );
  return room === undefined ||
    world === undefined ||
    bundle === undefined ||
    !selectsVariant
    ? undefined
    : lookHandler(
        { kind: 'look' },
        { ...neutralContext(bundle, state), world },
      )[0];
}
