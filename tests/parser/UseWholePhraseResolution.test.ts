// Red-first regression tests for finding W7-09: `use` must resolve the whole
// noun phrase before splitting it into an item/target pair
// (application-and-ui.md §5.2 name resolution and bare use fallback). The
// fixtures are deterministic in-memory bundles: no authored YAML, storage,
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

const SIGIL_ID = 'item-sigil-dot';
const AND_OPERATOR_ID = 'npc-and-operator';
const VALVE_KEY_ID = 'item-valve-key';
const BRASS_VALVE_ID = 'item-brass-valve';

function startPosition(): {
  readonly worldId: string;
  readonly areaId: string;
  readonly roomId: string;
} {
  return { worldId: 'world-stub', areaId: 'area-stub', roomId: START_ROOM };
}

// The carried sigil is named "dot sigil", while the actor's bare alias "dot"
// is resolvable on its own. The pair split therefore finds an actor/item pair
// before the whole phrase is ever tried; P-32 pins that the actor alias stays
// article-free and addressable.
function booleBundle(): ContentBundle {
  return {
    ...makeBundle(),
    items: catalogueOf([
      {
        id: SIGIL_ID,
        name: 'dot sigil',
        aliases: scopedAliases('dot sigil', 'conjunction sigil'),
        portable: false,
        description: 'A sigil stamped with a single dot.',
        initialRoom: START_ROOM,
      },
    ]),
    actors: catalogueOf([
      {
        id: AND_OPERATOR_ID,
        aliases: scopedAliases(
          'and gate',
          'conjunction',
          'dot',
          'under-butler',
        ),
        initialStateId: 'actorstate-and',
      },
    ]),
  };
}

function booleState(): GameState {
  return makeRuntimeState(
    makeStateDto({
      player: {
        position: startPosition(),
        inventory: [SIGIL_ID],
        lives: 3,
      },
      rooms: { [START_ROOM]: { inventory: [] } },
      npcs: {
        [AND_OPERATOR_ID]: {
          stateId: 'actorstate-and',
          knownTopics: [],
          inventory: [],
          topicUses: {},
        },
      },
    }),
  );
}

// No actor is present here, so the whole phrase "valve key brass valve" never
// resolves and the item-on-target pair remains the intended reading.
function pairBundle(): ContentBundle {
  return {
    ...makeBundle(),
    items: catalogueOf([
      {
        id: VALVE_KEY_ID,
        name: 'valve key',
        aliases: scopedAliases('valve key'),
        portable: true,
        description: 'A small valve key.',
        initialRoom: START_ROOM,
      },
      {
        id: BRASS_VALVE_ID,
        name: 'brass valve',
        aliases: scopedAliases('brass valve'),
        portable: false,
        description: 'A brass valve.',
        initialRoom: START_ROOM,
      },
    ]),
  };
}

function pairState(): GameState {
  return makeRuntimeState(
    makeStateDto({
      player: {
        position: startPosition(),
        inventory: [],
        lives: 3,
      },
      rooms: {
        [START_ROOM]: { inventory: [VALVE_KEY_ID, BRASS_VALVE_ID] },
      },
    }),
  );
}

describe('use whole-phrase resolution (application-and-ui.md §5.2)', () => {
  it('W7-09 / P-32: "use dot sigil" names the carried sigil, not the actor aliased "dot"', () => {
    expect(
      resolveGameCommand('use dot sigil', booleState(), booleBundle()),
    ).toEqual({ kind: 'use', itemId: SIGIL_ID });
  });

  it('W7-09 / P-32: the actor stays addressable by its bare, article-free alias', () => {
    expect(
      resolveGameCommand('talk to dot', booleState(), booleBundle()),
    ).toEqual({ kind: 'talk-to', actorId: AND_OPERATOR_ID });
  });

  it('W7-09 control: "use valve key brass valve" keeps the item-on-target pair', () => {
    expect(
      resolveGameCommand(
        'use valve key brass valve',
        pairState(),
        pairBundle(),
      ),
    ).toEqual({
      kind: 'use',
      itemId: VALVE_KEY_ID,
      targetId: BRASS_VALVE_ID,
    });
  });
});
