// Canonical signature from application-and-ui.md §8.
// An empty array means the command is allowed.
import type { ContentBundle } from '../../content/ContentBundle';
import type { GameState } from '../GameState';
import type { Random } from '../Random';
import type { Command } from '../commands/Command';
import type { ConditionEvaluator } from './ConditionEvaluator';
import type { World } from '../World';
import { createWorld } from '../World';

export interface RuleEngine {
  check(command: Command, state: GameState): readonly string[];
}

export interface RuleEngineDependencies {
  readonly bundle: ContentBundle;
  readonly evaluator: ConditionEvaluator;
  readonly random: Random;
  // TEMPORARY COMPAT: optional only for unaligned test fixtures. Production must
  // pass the shared World instance; RuleEngine delegates traversal to World and
  // must not evaluate exit preconditions itself (single traversal owner).
  readonly world?: World;
}

export function createRuleEngine(
  dependencies: RuleEngineDependencies,
): RuleEngine {
  const { bundle, evaluator, random } = dependencies;
  // Default is temporary compat for tests that do not wire a World yet. The
  // resulting World is equivalent when built from the same bundle/evaluator/random,
  // but callers should pass the shared instance to avoid API drift.
  const world =
    dependencies.world ?? createWorld({ bundle, evaluator, random });
  return {
    check(command, state): readonly string[] {
      if (command.kind !== 'go') return [];
      // A missing exit is reported by the verb handler; validation only gates
      // exits whose declared preconditions do not hold (architecture.md §6).
      const room = bundle.rooms.getById(state.player.position.roomId);
      const exit = room?.exits.find(
        (candidate) => candidate.direction === command.direction,
      );
      if (exit === undefined || world.canTraverse(exit, state)) return [];
      // application-and-ui.md §3.2/§8: a denial is one in-world line, authored
      // verbatim when supplied, never the failing precondition's technical name.
      return [
        exit.blockedText !== undefined && exit.blockedText.trim().length > 0
          ? exit.blockedText
          : 'That way is closed for now.',
      ];
    },
  };
}
