// Canonical signature from application-and-ui.md §8.
import type { ContentBundle } from '../content/ContentBundle';
import type { Position } from '../types/domain';
import type { GameState } from './GameState';
import type { Exit } from './Exit';
import type { Room } from './Room';
import type { Random } from './Random';
import type { TurnContext } from './TurnContext';
import type { ConditionEvaluator } from './rules/ConditionEvaluator';

export interface World {
  getRoom(position: Position): Room | undefined;
  canTraverse(exit: Exit, state: GameState): boolean;
}

export interface WorldDependencies {
  readonly bundle: ContentBundle;
  readonly evaluator: ConditionEvaluator;
  readonly random: Random;
}

export function createWorld(dependencies: WorldDependencies): World {
  const { bundle, evaluator, random } = dependencies;
  return {
    getRoom(position: Position): Room | undefined {
      return bundle.rooms.getById(position.roomId) as Room | undefined;
    },
    canTraverse(exit: Exit, state: GameState): boolean {
      if (exit.preconditions.length === 0) {
        return true;
      }
      const context: TurnContext = {
        turn: state.turn,
        state,
        bundle,
        random,
        command: { kind: 'go', direction: exit.direction },
      };
      return exit.preconditions.every((precondition) =>
        evaluator.evaluate(precondition, state, context),
      );
    },
  };
}
