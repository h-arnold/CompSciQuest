// P-20 and P-21 article-seam pins (parser-prose-surface.md §2;
// application-and-ui.md §5.2; npcs.md §3). Policy A moves article stripping to
// one owner at the command seam: exactly one leading article is dropped per
// noun phrase for every content-noun verb, and the resolver and scenery
// fallback never strip. Each articled form must therefore resolve to exactly
// the same Command as its article-less reference, while a doubled article stays
// unknown. Fixtures are in-memory literals: no authored YAML, real storage,
// wall clock, random source, network or production file is used.

import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import type { ActorDefinition } from '../../src/content/ActorDefinition';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import type { GameState } from '../../src/core/GameState';
import {
  catalogueOf,
  makeBundle,
  makeRuntimeState,
  makeStateDto,
} from '../fixtures/persistence';
import { scopedAliases, type AliasInput } from '../fixtures/aliases';
import { generatedScenery, withRoomScenery } from '../fixtures/scenery';

const ROOM_ID = 'room-article-seam';
const ARRIVAL_ROOM_ID = 'room-arrival';
const ARCHIVIST_ID = 'npc-article-archivist';

const LANTERN_ID = 'item-article-lantern';
const DOOR_ID = 'item-article-door';
const KEY_ID = 'item-article-key';
const CARD_ID = 'item-article-card';
const HANGER_ID = 'item-article-hanger';
const MALLET_ID = 'item-article-mallet';
const BELL_ID = 'item-article-bell';
const RING_ID = 'item-article-ring';
const CHUTE_ID = 'item-article-chute';

function item(
  id: string,
  name: string,
  aliases: readonly AliasInput[],
  isPortable = true,
): ItemDefinition {
  return {
    id,
    name,
    aliases: scopedAliases(...aliases),
    portable: isPortable,
    description: `${name} fixture.`,
    initialRoom: ROOM_ID,
  };
}

const ARCHIVIST: ActorDefinition = {
  id: ARCHIVIST_ID,
  aliases: scopedAliases('archivist'),
  initialStateId: 'actorstate-idle',
};

// One deterministic room holding every noun the P-20 pairs use, with the
// mallet and ring carried, so every phrase names exactly one visible candidate
// (application-and-ui.md §5.2; npcs.md §3).
function seamBundle(): ContentBundle {
  return {
    ...makeBundle({ emptyContent: true }),
    items: catalogueOf([
      item(LANTERN_ID, 'Lantern', ['lantern']),
      item(DOOR_ID, 'Door', ['door'], false),
      item(KEY_ID, 'Key', ['key']),
      item(CARD_ID, 'Card', ['card']),
      item(HANGER_ID, 'Hanger', ['hanger'], false),
      item(MALLET_ID, 'Mallet', ['mallet']),
      item(BELL_ID, 'Practice bell', ['bell']),
      item(RING_ID, 'Ring', ['ring']),
      item(CHUTE_ID, 'Rubbish chute', ['chute'], false),
    ]),
    actors: catalogueOf([ARCHIVIST]),
  };
}

function seamState(): GameState {
  return makeRuntimeState(
    makeStateDto({
      player: {
        position: {
          worldId: 'world-stub',
          areaId: 'area-stub',
          roomId: ROOM_ID,
        },
        inventory: [MALLET_ID, RING_ID],
        lives: 3,
      },
      rooms: {
        [ROOM_ID]: {
          inventory: [
            LANTERN_ID,
            DOOR_ID,
            KEY_ID,
            CARD_ID,
            HANGER_ID,
            BELL_ID,
            CHUTE_ID,
          ],
        },
      },
      npcs: {
        [ARCHIVIST_ID]: {
          stateId: 'actorstate-idle',
          knownTopics: [],
          inventory: [],
          topicUses: {},
        },
      },
    }),
  );
}

// Every content-noun verb shape with one leading article per noun phrase,
// paired with its article-less reference. The article form must equal the
// reference exactly: same kind and same resolved IDs, no partial command.
const ARTICLE_PAIRS: readonly (readonly [string, string])[] = [
  ['take the lantern', 'take lantern'],
  ['drop the lantern', 'drop lantern'],
  ['examine the lantern', 'examine lantern'],
  ['open the door', 'open door'],
  ['close the door', 'close door'],
  ['unlock the door with the key', 'unlock door with key'],
  ['put the card on the hanger', 'put card on hanger'],
  ['use the mallet on the bell', 'use mallet on bell'],
  ['give the archivist the ring', 'give archivist ring'],
  ['show the archivist the ring', 'show archivist ring'],
  ['talk to the archivist', 'talk to archivist'],
  ['look in the chute', 'look in chute'],
];

describe('P-20 article seam: one leading article per noun phrase (parser-prose-surface.md §2)', () => {
  for (const [articled, bare] of ARTICLE_PAIRS) {
    it(`P-20: '${articled}' resolves to the same command as '${bare}'`, () => {
      const state = seamState();
      const bundle = seamBundle();

      // Harness guard: the article-less reference is the expected shape.
      const expected = resolveGameCommand(bare, state, bundle);
      expect(
        expected.kind,
        `the article-less reference '${bare}' must resolve first`,
      ).not.toBe('unknown');

      expect(resolveGameCommand(articled, state, bundle)).toEqual(expected);
    });
  }
});

describe('P-21 article seam: a doubled article stays unknown (parser-prose-surface.md §2)', () => {
  it('P-21: only one article is stripped, so a doubled article stays unknown', () => {
    const state = seamState();
    const bundle = seamBundle();

    // The prepositioned `use` form: one strip leaves `the mallet`, which no
    // name matches.
    expect(
      resolveGameCommand(
        'use the the mallet on the practice bell',
        state,
        bundle,
      ),
    ).toEqual({
      kind: 'unknown',
      raw: 'use the the mallet on the practice bell',
    });

    // Scenery fallback: the resolver and resolveScenery() never strip, so a
    // second strip cannot happen there either. The single-article guard proves
    // the one strip is what the doubled form must not get twice.
    const arrivalState = makeRuntimeState(
      makeStateDto({
        player: {
          position: {
            worldId: 'world-stub',
            areaId: 'area-stub',
            roomId: ARRIVAL_ROOM_ID,
          },
          inventory: [],
          lives: 3,
        },
        rooms: { [ARRIVAL_ROOM_ID]: { inventory: [] } },
      }),
    );
    const arrivalBundle = withRoomScenery(
      makeBundle({ emptyContent: true }),
      ARRIVAL_ROOM_ID,
      [generatedScenery('scenery-arrival-register')],
    );
    const single = resolveGameCommand(
      'examine the register',
      arrivalState,
      arrivalBundle,
    );
    expect(
      single.kind,
      'the single article must resolve after the seam strip',
    ).toBe('examine');
    expect(
      resolveGameCommand(
        'examine the the register',
        arrivalState,
        arrivalBundle,
      ),
    ).toEqual({ kind: 'unknown', raw: 'examine the the register' });
  });
});
