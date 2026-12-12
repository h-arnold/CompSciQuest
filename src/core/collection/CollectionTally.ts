// Single owner of the optional collectible convention (areas.md §3 duck
// collectible; storage-schema.md §3.3 invariant 3; application-and-ui.md
// §7.2): the authoring marker value, the persisted flag key,
// first-acquisition recording and view tally.
// It names no content ID and awards no score or effect of its own.
import type { ContentBundle } from '../../content/ContentBundle';
import type { GameEvent } from '../events/GameEvent';
import type { GameState } from '../GameState';

const MARKER = 'duck' as const;

function flagKey(itemId: string): string {
  return `collected:${itemId}`;
}

function isMarked(bundle: ContentBundle | undefined, itemId: string): boolean {
  return bundle?.items.getById(itemId)?.collection === MARKER;
}

interface CollectionTally {
  readonly marker: 'duck';
  collectedFlag(itemId: string): string;
  recordAcquisition(
    state: GameState,
    bundle: ContentBundle | undefined,
    itemId: string,
    toOwnerId: string,
  ): GameEvent | undefined;
  collected(state: GameState, bundle: ContentBundle): number;
  total(bundle: ContentBundle): number;
}

export const collectionTally: CollectionTally = {
  marker: MARKER,

  collectedFlag(itemId): string {
    return flagKey(itemId);
  },

  recordAcquisition(state, bundle, itemId, toOwnerId): GameEvent | undefined {
    if (toOwnerId !== 'player' || !isMarked(bundle, itemId)) return undefined;
    const flag = flagKey(itemId);
    if (state.flags[flag] === true) return undefined;
    (state.flags as Record<string, boolean>)[flag] = true;
    return { type: 'flag-changed', flag, value: true };
  },

  collected(state, bundle): number {
    return bundle.items.all.filter(
      (item) =>
        item.collection === MARKER && state.flags[flagKey(item.id)] === true,
    ).length;
  },

  total(bundle): number {
    return bundle.items.all.filter((item) => item.collection === MARKER).length;
  },
};
