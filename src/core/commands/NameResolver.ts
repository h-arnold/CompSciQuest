// Signature owned by this file: NameResolver.resolve.
import type { ContentBundle } from '../../content/ContentBundle';
import type { GameState } from '../GameState';
import { buildNameIndex, resolveScopedName } from './NameScoping';

export interface NameResolver {
  resolve(
    phrase: string,
    state: GameState,
    bundle: ContentBundle,
  ): string | undefined;
}

// Content supplies the aliases (application-and-ui.md §5.2); visibility comes
// from the live state. NameScoping tries the room tier, then area, then world,
// so a local name shadows a global one and an ambiguous tier resolves nothing.
// There is deliberately no disambiguation prompt.
export function createNameResolver(): NameResolver {
  return {
    resolve(phrase, state, bundle) {
      return resolveScopedName(phrase, buildNameIndex(bundle), state);
    },
  };
}
