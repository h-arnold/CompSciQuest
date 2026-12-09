// Red-first regression tests for the bare put form advertised in
// application-and-ui.md §5.1 (`put <item> <target>` / `place <item> <target>`):
// both noun phrases must resolve as whole names even when each is multi-word.
// The fixtures are deterministic in-memory bundles: no authored YAML, storage,
// clock, Math.random, network or production file is used.

import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { GameState } from '../../src/core/GameState';
import { START_ROOM } from '../fixtures/parser';
import {
  catalogueOf,
  makeBundle,
  makeRuntimeState,
  makeStateDto,
} from '../fixtures/persistence';
import { scopedAliases } from '../fixtures/aliases';

const PORTRAIT_ID = 'item-and-portrait';
const FRAME_ID = 'item-and-frame';

function startPosition(): {
  readonly worldId: string;
  readonly areaId: string;
  readonly roomId: string;
} {
  return { worldId: 'world-stub', areaId: 'area-stub', roomId: START_ROOM };
}

// Both names are two words, and the first word of each is the conjunction "and",
// so a last-token split can never resolve them: only a resolution that tries
// every split point finds the item/target pair.
function conjunctionBundle(): ContentBundle {
  return {
    ...makeBundle(),
    items: catalogueOf([
      {
        id: PORTRAIT_ID,
        name: 'and portrait',
        aliases: scopedAliases('and portrait'),
        portable: true,
        description: 'A portrait joined by a conjunction.',
        initialRoom: START_ROOM,
      },
      {
        id: FRAME_ID,
        name: 'and frame',
        aliases: scopedAliases('and frame'),
        portable: false,
        description: 'A frame joined by a conjunction.',
        initialRoom: START_ROOM,
      },
    ]),
  };
}

function conjunctionState(): GameState {
  return makeRuntimeState(
    makeStateDto({
      player: {
        position: startPosition(),
        inventory: [PORTRAIT_ID],
        lives: 3,
      },
      rooms: { [START_ROOM]: { inventory: [FRAME_ID] } },
    }),
  );
}

describe('put bare-form resolution (application-and-ui.md §5.1)', () => {
  it('W7-PUT-BARE: "put and portrait and frame" resolves both multi-word names', () => {
    expect(
      resolveGameCommand(
        'put and portrait and frame',
        conjunctionState(),
        conjunctionBundle(),
      ),
    ).toEqual({ kind: 'put', itemId: PORTRAIT_ID, targetId: FRAME_ID });
  });

  it('W7-PUT-BARE control: "put and portrait in and frame" resolves the same command', () => {
    expect(
      resolveGameCommand(
        'put and portrait in and frame',
        conjunctionState(),
        conjunctionBundle(),
      ),
    ).toEqual({ kind: 'put', itemId: PORTRAIT_ID, targetId: FRAME_ID });
  });

  it('W7-PUT-BARE alias: "place and portrait and frame" resolves the same command', () => {
    // `place` is the declared alias of `put` (CommandTable.ts), so it shares the
    // bare-form reading; this is the same intended failure as the first test,
    // kept separate so the alias path is pinned too.
    expect(
      resolveGameCommand(
        'place and portrait and frame',
        conjunctionState(),
        conjunctionBundle(),
      ),
    ).toEqual({ kind: 'put', itemId: PORTRAIT_ID, targetId: FRAME_ID });
  });
});
