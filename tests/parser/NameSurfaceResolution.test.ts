// P-01..P-19 through the public seams the game already exposes:
// `resolveGameCommand()` (src/application/commandResolution.ts),
// `createNameResolver()` (src/core/commands/NameResolver.ts) and
// `resolveScenery()` (src/core/commands/InteractionRules.ts). This file pins how
// the shared matcher is consumed (parser-prose-surface.md §1;
// application-and-ui.md §5.2). Fixtures are in-memory literals: no authored
// YAML, real storage, wall clock, random source or network is read.
import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import { resolveScenery } from '../../src/core/commands/InteractionRules';
import { createNameResolver } from '../../src/core/commands/NameResolver';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import type { SceneryDefinition } from '../../src/content/SceneryDefinition';
import type { GameState } from '../../src/core/GameState';
import { scopedAliases, type AliasInput } from '../fixtures/aliases';
import { KEY_A, makeParserBundle, makeParserState } from '../fixtures/parser';
import { generatedScenery, withRoomScenery } from '../fixtures/scenery';
import {
  USE_SEAM_ROOM_ID,
  useSeamBundle,
  useSeamState,
} from '../fixtures/useSeamFixtures';

// The colour court carries the code-owned plate frame and its `frame` alias.
const COLOUR_COURT = 'room-colour-court';
const PLATE_FRAME = 'scenery-plate-frame';

function fixtureItem(
  id: string,
  name: string,
  aliases: readonly AliasInput[] = [],
): ItemDefinition {
  return {
    id,
    name,
    aliases: scopedAliases(...aliases),
    portable: true,
    description: `${name} fixture.`,
    initialRoom: USE_SEAM_ROOM_ID,
  };
}

interface Scene {
  readonly state: GameState;
  readonly bundle: ContentBundle;
}

// One room holding every fixture item, so visibility comes from the room
// inventory alone and the scene is deterministic.
function scene(
  items: readonly ItemDefinition[],
  roomId: string = USE_SEAM_ROOM_ID,
  roomScenery: readonly SceneryDefinition[] = [],
): Scene {
  return {
    state: useSeamState({
      roomId,
      roomInventory: items.map((entry) => entry.id),
    }),
    bundle: withRoomScenery(useSeamBundle(items), roomId, roomScenery),
  };
}

describe('name resolution through the resolver and command seam', () => {
  it('P-01: examine brass key resolves the sole owner and keeps the examine command', () => {
    const state = makeParserState();
    const bundle = makeParserBundle();

    expect(createNameResolver().resolve('brass key', state, bundle)).toBe(
      KEY_A,
    );
    expect(resolveGameCommand('examine brass key', state, bundle)).toEqual({
      kind: 'examine',
      targetId: KEY_A,
    });
  });

  it('P-02: one head-noun owner resolves, two stay unknown with no disambiguation reply', () => {
    const resolver = createNameResolver();
    const one = scene([fixtureItem('item-brass-key', 'Brass key')]);

    expect(resolver.resolve('key', one.state, one.bundle)).toBe(
      'item-brass-key',
    );
    expect(resolveGameCommand('examine key', one.state, one.bundle)).toEqual({
      kind: 'examine',
      targetId: 'item-brass-key',
    });

    const two = scene([
      fixtureItem('item-brass-key', 'Brass key'),
      fixtureItem('item-silver-key', 'Silver key'),
    ]);

    expect(resolver.resolve('key', two.state, two.bundle)).toBeUndefined();
    expect(resolveGameCommand('examine key', two.state, two.bundle)).toEqual({
      kind: 'unknown',
      raw: 'examine key',
    });
  });

  it('P-03: a multiword phrase stays unknown even when its final word is a name head', () => {
    const state = makeParserState();
    const bundle = makeParserBundle();

    expect(
      createNameResolver().resolve('old key', state, bundle),
    ).toBeUndefined();
    expect(resolveGameCommand('examine old key', state, bundle)).toEqual({
      kind: 'unknown',
      raw: 'examine old key',
    });
  });

  it('P-04: a singular typed phrase resolves a plural alias', () => {
    const { state, bundle } = scene([
      fixtureItem('item-shade', 'Shade stack', ['shade cards']),
    ]);

    expect(createNameResolver().resolve('shade card', state, bundle)).toBe(
      'item-shade',
    );
    expect(resolveGameCommand('examine shade card', state, bundle)).toEqual({
      kind: 'examine',
      targetId: 'item-shade',
    });
  });

  it('P-06: glass and glasses resolve each other through the resolver', () => {
    const resolver = createNameResolver();
    const pluralOwner = scene([fixtureItem('item-glass', 'Glasses')]);

    expect(
      resolver.resolve('glass', pluralOwner.state, pluralOwner.bundle),
    ).toBe('item-glass');

    const singularOwner = scene([fixtureItem('item-glass', 'Glass')]);

    expect(
      resolver.resolve('glasses', singularOwner.state, singularOwner.bundle),
    ).toBe('item-glass');
  });

  it('P-09: two plural-equivalent owners stay unknown and no candidate is guessed', () => {
    const resolver = createNameResolver();
    const one = scene([fixtureItem('item-card-a', 'Shade card', ['card'])]);

    // Harness guard: the plural equivalence resolves while only one owner
    // matches, so the two-owner case below is ambiguity and not a plain miss.
    expect(resolver.resolve('cards', one.state, one.bundle)).toBe(
      'item-card-a',
    );

    const two = scene([
      fixtureItem('item-card-a', 'Shade card', ['card']),
      fixtureItem('item-card-b', 'Step card', ['card']),
    ]);

    expect(resolver.resolve('cards', two.state, two.bundle)).toBeUndefined();
    expect(resolveGameCommand('examine cards', two.state, two.bundle)).toEqual({
      kind: 'unknown',
      raw: 'examine cards',
    });
  });

  it('P-10: exact full beats plural-equivalent full through the resolver', () => {
    const resolver = createNameResolver();
    const pluralOnly = scene([fixtureItem('item-cards', 'Cards')]);

    // Harness guard: the plural form is a real candidate on its own.
    expect(resolver.resolve('card', pluralOnly.state, pluralOnly.bundle)).toBe(
      'item-cards',
    );

    const both = scene([
      fixtureItem('item-cards', 'Cards'),
      fixtureItem('item-card', 'Card'),
    ]);

    expect(resolver.resolve('card', both.state, both.bundle)).toBe('item-card');
  });

  it('P-14: object exact head beats object plural full through the resolver', () => {
    const resolver = createNameResolver();
    const pluralOnly = scene([fixtureItem('item-keys', 'Keys')]);

    // Harness guard: `key` matches `Keys` by plural equivalence on its own.
    expect(resolver.resolve('key', pluralOnly.state, pluralOnly.bundle)).toBe(
      'item-keys',
    );

    const both = scene([
      fixtureItem('item-keys', 'Keys'),
      fixtureItem('item-brass-key', 'Brass key'),
    ]);

    expect(resolver.resolve('key', both.state, both.bundle)).toBe(
      'item-brass-key',
    );
  });

  it('P-19: an owner declaring both forms resolves either typed form', () => {
    const { state, bundle } = scene([
      fixtureItem('item-card', 'Card', ['cards']),
    ]);
    const resolver = createNameResolver();

    expect(resolver.resolve('card', state, bundle)).toBe('item-card');
    expect(resolver.resolve('cards', state, bundle)).toBe('item-card');
  });
});

describe('name resolution across items and scenery', () => {
  it('P-11/NS-05: a room-tier scenery exact full is consulted before a world-tier item exact full', () => {
    const { state, bundle } = scene(
      [fixtureItem('item-frame', 'Frame')],
      COLOUR_COURT,
      [generatedScenery(PLATE_FRAME)],
    );

    // Harness guard: the scenery alias resolves in this room on its own.
    expect(resolveScenery('frame', state, bundle)).toBe(PLATE_FRAME);

    // NS-05: tiers are consulted room, then area, then world, so the
    // room-scoped scenery wins even though the item's exact full matches too.
    expect(createNameResolver().resolve('frame', state, bundle)).toBe(
      PLATE_FRAME,
    );
    expect(resolveGameCommand('examine frame', state, bundle)).toEqual({
      kind: 'examine',
      targetId: PLATE_FRAME,
    });
  });
});
