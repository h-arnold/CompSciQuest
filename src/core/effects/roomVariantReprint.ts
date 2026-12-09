// A fact that selects a variant of the player's current room description
// reprints that room's text (first-steps-guidance.md §Content: room guidance
// blocks; application-and-ui.md §6.1 and §9). The reprint is the message `look`
// emits for the post-effect state, so the transcript shape keeps one owner.
import type { ContentBundle } from '../../content/ContentBundle';
import { variantsOf } from '../../content/ConditionalText';
import { lookHandler } from '../commands/verbs/worldHandlers';
import type { GameState } from '../GameState';
import type { Condition } from '../rules/Condition';
import { neutralContext } from '../rules/ConditionContext';
import type { World } from '../World';
import type { Effect } from './Effect';

// shared-rules.md §3: these four leaf facts are written by the fact-changing
// effect paths (application-and-ui.md §9). Other Condition kinds are out of
// slice and never select a reprint here.
type ChangedFact =
  | { readonly kind: 'flag-set'; readonly flag: string }
  | { readonly kind: 'has-item'; readonly itemId: string }
  | { readonly kind: 'quiz-passed'; readonly quizId: string }
  | { readonly kind: 'puzzle-solved'; readonly puzzleId: string };

// shared-rules.md §3: the `quiz-passed` leaf reads the flag with this prefix.
// Both directions of that form live here, next to the fact shape they describe.
const QUIZ_PASSED_PREFIX = 'quiz-passed:';

export function quizPassedFlagFor(quizId: string): string {
  return `${QUIZ_PASSED_PREFIX}${quizId}`;
}

export function quizIdFromPassedFlag(flag: string): string | undefined {
  return flag.startsWith(QUIZ_PASSED_PREFIX)
    ? flag.slice(QUIZ_PASSED_PREFIX.length)
    : undefined;
}

// A variant consumes a changed fact when a leaf of that kind and id occurs at
// any depth, including inside all, any and not (shared-rules.md §3).
function doesConditionUseFact(
  condition: Condition,
  fact: ChangedFact,
): boolean {
  if (fact.kind === 'flag-set' && condition.kind === 'flag-set')
    return condition.flag === fact.flag;
  if (fact.kind === 'has-item' && condition.kind === 'has-item')
    return condition.itemId === fact.itemId;
  if (fact.kind === 'quiz-passed' && condition.kind === 'quiz-passed')
    return condition.quizId === fact.quizId;
  if (fact.kind === 'puzzle-solved' && condition.kind === 'puzzle-solved')
    return condition.puzzleId === fact.puzzleId;
  if (condition.kind === 'all' || condition.kind === 'any') {
    return condition.of.some((child) => doesConditionUseFact(child, fact));
  }
  return condition.kind === 'not' && doesConditionUseFact(condition.of, fact);
}

// Returns the canonical room-description message effect, or undefined when the
// changed fact is not consumed by the current room. `look` is the one builder
// for that effect; the neutral context keeps the evaluation turn-free and the
// injected world is the one already bound to this turn.
export function roomVariantReprint(
  state: GameState,
  fact: ChangedFact,
  bundle: ContentBundle | undefined,
  world: World | undefined,
): Effect | undefined {
  const room = bundle?.rooms.getById(state.player.position.roomId);
  const selectsVariant =
    room !== undefined &&
    variantsOf(room.description).some((variant) =>
      doesConditionUseFact(variant.when, fact),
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
