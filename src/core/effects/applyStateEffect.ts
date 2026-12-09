// State-effect application extracted from EffectApplier. Called only from
// EffectApplier (apply, applyItemEffect and areaChangeEvents), so the mutation
// path stays behind EffectApplier.apply as the sole entry point
// (shared-rules.md §5). The reprint helpers sit with the effect they append to.
import type { ContentBundle } from '../../content/ContentBundle';
import { areaPairForTopic, ensureProgressRow } from '../AreaProgress';
import type { GameEvent } from '../events/GameEvent';
import type { GameState } from '../GameState';
import type { World } from '../World';
import type { Effect } from './Effect';
import { quizIdFromPassedFlag, roomVariantReprint } from './roomVariantReprint';

type ChangedFact = Parameters<typeof roomVariantReprint>[1];

// Every documented fact reuses `look` as the one builder for the same
// post-effect state (application-and-ui.md §6.1 and §9). The neutral context
// keeps the evaluation turn-free and the injected world belongs to this turn.
function appendReprint(
  events: readonly GameEvent[],
  reprint: Effect | undefined,
  state: GameState,
  bundle: ContentBundle | undefined,
  world: World | undefined,
): readonly GameEvent[] {
  return reprint === undefined
    ? events
    : [...events, ...(applyStateEffect(state, reprint, bundle, world) ?? [])];
}

function reprintForFacts(
  events: readonly GameEvent[],
  facts: readonly ChangedFact[],
  state: GameState,
  bundle: ContentBundle | undefined,
  world: World | undefined,
): readonly GameEvent[] {
  // A single write can stand for more than one documented fact: a `set-flag`
  // of `quiz-passed:<quizId>` is both a `flag-set` write and a `quiz-passed`
  // fact. Each fact builds the same room text for the same post-effect state,
  // so the first consumed one is emitted once even when both are consumed.
  return appendReprint(
    events,
    facts
      .map((fact) => roomVariantReprint(state, fact, bundle, world))
      .find((candidate) => candidate !== undefined),
    state,
    bundle,
    world,
  );
}

export function reprintForFact(
  events: readonly GameEvent[],
  fact: ChangedFact,
  state: GameState,
  bundle: ContentBundle | undefined,
  world: World | undefined,
): readonly GameEvent[] {
  return reprintForFacts(events, [fact], state, bundle, world);
}

export function applyStateEffect(
  state: GameState,
  effect: Effect,
  bundle: ContentBundle | undefined,
  world: World | undefined,
): readonly GameEvent[] | undefined {
  if (effect.kind === 'change-lives') {
    const player = state.player as { lives: number };
    player.lives = Math.max(0, player.lives + effect.delta);
    return [{ type: 'lives-changed', lives: player.lives }];
  }
  if (effect.kind === 'set-flag') {
    (state.flags as Record<string, boolean>)[effect.flag] = effect.value;
    const facts: ChangedFact[] = [{ kind: 'flag-set', flag: effect.flag }];
    const quizId = quizIdFromPassedFlag(effect.flag);
    if (quizId !== undefined) facts.push({ kind: 'quiz-passed', quizId });
    return reprintForFacts(
      [{ type: 'flag-changed', flag: effect.flag, value: effect.value }],
      facts,
      state,
      bundle,
      world,
    );
  }
  if (effect.kind === 'message') {
    if (effect.roomDescription !== true)
      return [{ type: 'message', text: effect.text }];
    if (effect.lines === undefined)
      return [{ type: 'message', text: effect.text, roomDescription: true }];
    // prettier-ignore
    return [{ type: 'message', text: effect.text, roomDescription: true, lines: effect.lines }];
  }
  if (effect.kind === 'complete-topic') {
    const pair = areaPairForTopic(bundle, effect.topicId) ?? {
      worldId: state.player.position.worldId,
      areaId: state.player.position.areaId,
    };
    const current = ensureProgressRow(state, bundle, pair.worldId, pair.areaId);
    if (!current.completedTopics.includes(effect.topicId)) {
      current.completedTopics.push(effect.topicId);
    }
    return [{ type: 'topic-completed', topicId: effect.topicId }];
  }
  if (effect.kind === 'schedule') {
    (state.schedule as unknown[]).push(effect.event);
    return [
      {
        type: 'scheduled',
        eventId: effect.event.id,
        kind: effect.event.kind,
        remainingTurns: effect.event.remainingTurns,
      },
    ];
  }
  return undefined;
}
