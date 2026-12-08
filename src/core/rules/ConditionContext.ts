// Shared neutral TurnContext factory from conditional-text.md §Selection
// (TurnContext itself is canonical in application-and-ui.md §8). Evaluations
// outside a turn, such as the topic menu and room summaries, build their
// context here so `world` stays omitted and no turn command leaks in.
import type { ContentBundle } from '../../content/ContentBundle';
import type { Command } from '../commands/Command';
import type { GameState } from '../GameState';
import type { Random } from '../Random';
import type { TurnContext } from '../TurnContext';

// The shared ConditionEvaluator is pinned to a TurnContext, but every
// condition kind is a pure function of GameState, so neutral evaluations
// need no real randomness. The port is never drawn, and a draw fails loudly
// rather than inventing a value.
const NEVER_DRAWN_RANDOM: Random = {
  nextInt(): number {
    throw new Error('neutral context conditions must not draw random values');
  },
};

// A look command keeps the context neutral: the evaluation is not a turn, so
// no give or show verb may leak into it.
const NEUTRAL_COMMAND: Command = { kind: 'look' };

export function neutralContext(
  bundle: ContentBundle,
  state: GameState,
): TurnContext {
  return {
    turn: state.turn,
    state,
    bundle,
    random: NEVER_DRAWN_RANDOM,
    command: NEUTRAL_COMMAND,
  };
}
