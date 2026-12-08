// Shared helpers for the rubbish-chute put seam tests (matrix rows RC-PUT-*).
// Every collaborator is injected: no authored YAML, real storage, clock,
// Math.random, network or production file is used.
import { expect } from 'vitest';
import type { Command } from '../../src/core/commands/Command';
import { getCommandHandler } from '../../src/core/commands/verbs/index';
import { createEffectApplier } from '../../src/core/effects/EffectApplier';
import type { Effect } from '../../src/core/effects/Effect';
import type { GameEvent } from '../../src/core/events/GameEvent';
import type { GameState } from '../../src/core/GameState';
import type { TurnContext } from '../../src/core/TurnContext';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { ConditionalText } from '../../src/content/ConditionalText';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import { FakeRandom } from './persistence';
import { CHUTE_ID } from './rubbishChute';

export type MessageEffect = Extract<Effect, { kind: 'message' }>;

export function isMessage(effect: Effect): effect is MessageEffect {
  return effect.kind === 'message';
}

export function contextFor(
  state: GameState,
  bundle: ContentBundle,
  command: Command,
): TurnContext {
  return {
    turn: state.turn,
    state,
    bundle,
    random: new FakeRandom([0]),
    command,
  };
}

export function putEffects(
  state: GameState,
  bundle: ContentBundle,
  itemId: string,
  targetId: string,
): readonly Effect[] {
  const command: Command = { kind: 'put', itemId, targetId };
  const handler = getCommandHandler(command);
  expect(
    handler,
    'put must have a verb handler (application-and-ui.md §5.1)',
  ).toBeTypeOf('function');
  return handler?.(command, contextFor(state, bundle, command)) ?? [];
}

export function applyEffects(
  state: GameState,
  bundle: ContentBundle,
  effects: readonly Effect[],
): readonly GameEvent[] {
  const applier = createEffectApplier(state, {
    random: new FakeRandom([0]),
    bundle,
  });
  return effects.flatMap((effect) => applier.apply(effect));
}

// CT-ITEM type flip: ItemDefinition text fields become ConditionalText in
// S4, so card-line readers extract plain-or-default instead of assuming a
// string. Today's authored cards are plain strings, so the extracted line
// is unchanged.
export function plainTextOf(
  value: ConditionalText | undefined,
): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === 'string' ? value : value.default;
}

// A card-authored reply comes from the item's own interactionText, never from
// a literal row text: the amended put contract (speaksTargetText/speaksItemText)
// reads interactionText.success, then useText.success, then the description.
export function interactionLine(item: ItemDefinition): string {
  const line = plainTextOf(item.interactionText?.success);
  if (line === undefined) {
    throw new Error(`the ${item.id} fixture card must carry interactionText`);
  }
  return line;
}

export function chuteLine(bundle: ContentBundle): string {
  const chute = bundle.items.getById(CHUTE_ID);
  if (chute === undefined) {
    throw new Error('the real bundle must carry the rubbish chute');
  }
  return interactionLine(chute);
}
