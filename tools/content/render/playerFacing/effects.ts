// Player-facing effect readers (quests.md §8 `Player-facing mode`, items 3-5).
// One owner for the `message` and `set-actor-state` readings, so the command
// path, the topic path and the puzzle-message path cannot diverge.

import { asObjectArray, asText } from '../../gates/common.ts';

export function messageTexts(effects: unknown): readonly string[] {
  return asObjectArray(effects).flatMap((effect) =>
    asText(effect['kind']) === 'message' ? [asText(effect['text'])] : [],
  );
}

export interface SetStateEffect {
  readonly actorId: string;
  readonly stateId: string;
}

export function setStateEffects(effects: unknown): readonly SetStateEffect[] {
  return asObjectArray(effects).flatMap((effect) =>
    asText(effect['kind']) === 'set-actor-state'
      ? {
          actorId: asText(effect['actorId']),
          stateId: asText(effect['stateId']),
        }
      : [],
  );
}
