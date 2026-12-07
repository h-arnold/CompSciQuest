// Canonical signature from application-and-ui.md §8.
import type { ContentBundle } from '../../content/ContentBundle';
import type { GameState } from '../GameState';
import { sceneryCandidates } from './InteractionRules';
import { itemVisibility } from './ItemVisibility';
import { type NameCandidate, resolveName } from './NameMatching';

export interface NameResolver {
  resolve(
    phrase: string,
    state: GameState,
    bundle: ContentBundle,
  ): string | undefined;
}

// Content supplies the aliases (application-and-ui.md §5.2); visibility comes
// from the live state. Items, actors and scenery are one candidate list for the
// shared matcher, so its phase table decides across kinds. A phrase matching
// more than one owner is ambiguous and yields nothing — there is deliberately
// no disambiguation prompt.
export function createNameResolver(): NameResolver {
  return {
    resolve(phrase, state, bundle) {
      const visible = itemVisibility.visibleInRoom(state, bundle);
      const candidates: readonly NameCandidate[] = [
        ...bundle.items.all
          .filter((item) => visible.has(item.id))
          .map((item): NameCandidate => ({
            id: item.id,
            kind: 'object',
            names: [item.name, ...item.aliases],
          })),
        ...bundle.actors.all
          .filter((actor) => state.npcs[actor.id] !== undefined)
          .map((actor): NameCandidate => ({
            id: actor.id,
            kind: 'object',
            names: actor.aliases,
          })),
        ...sceneryCandidates(state.player.position.roomId),
      ];
      return resolveName(phrase, candidates);
    },
  };
}
