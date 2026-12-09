// Show-hint application extracted from EffectApplier. Called only from
// EffectApplier.applySystemEffect, so the mutation path stays behind
// EffectApplier.apply as the sole entry point (shared-rules.md §5). The hint
// levels, counter and score penalty are the only writes; the canonical
// hint-shown and hint-penalty-applied events are emitted in one batch.
import type { ContentBundle } from '../../content/ContentBundle';
import type { GameEvent } from '../events/GameEvent';
import type { GameState } from '../GameState';
import type { Effect } from './Effect';

export function showHint(
  state: GameState,
  effect: Extract<Effect, { kind: 'show-hint' }>,
  bundle: ContentBundle | undefined,
): readonly GameEvent[] {
  const hints = state.hints as Record<
    string,
    { levelsShown: readonly number[]; lastShownTurn?: number }
  >;
  const previous = hints[effect.hintId];
  const levelsShown = previous?.levelsShown.includes(effect.level)
    ? [...previous.levelsShown]
    : [...(previous?.levelsShown ?? []), effect.level];
  hints[effect.hintId] = { levelsShown, lastShownTurn: state.turn };
  const key = `hints-shown:${effect.hintId}`;
  const counters = state.counters as Record<string, number>;
  counters[key] = (counters[key] ?? 0) + 1;
  const penalty =
    bundle?.hints
      .getById(effect.hintId)
      ?.levels.find((level) => level.level === effect.level)?.scorePenalty ?? 0;
  return [
    {
      type: 'hint-shown',
      hintId: effect.hintId,
      level: effect.level,
      text: effect.text,
    },
    { type: 'hint-penalty-applied', hintId: effect.hintId, delta: penalty },
  ];
}
