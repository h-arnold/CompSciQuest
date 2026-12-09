// Red-first tests for the `look in|inside|into <remainder>` to `use` mapping
// (application-and-ui.md §5.2; matrix rows RC-CMD-01 to RC-CMD-10). The mapping
// is item-only: an actor, a scenery name or an unresolved phrase keeps `look`.
// Fixtures are deterministic in-memory bundles: no authored YAML, storage,
// clock, Math.random, network or production file is used.
import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import { createNameResolver } from '../../src/core/commands/NameResolver';
import {
  CHUTE_ID,
  MAID_ID,
  WARP_WALK_ID,
  chuteBundle,
  chuteState,
  maidActor,
  maidState,
} from '../fixtures/rubbishChute';
import { generatedScenery, withRoomScenery } from '../fixtures/scenery';

// The warp-walk card carries the section lights the deleted code-owned table
// used to supply; the real generated entry keeps its ID, aliases and prose.
const SECTION_LIGHTS_ID = 'scenery-section-lights';

describe('look in resolves to use only for a visible item (application-and-ui.md §5.2)', () => {
  it('RC-CMD-01: "look in chute" resolves to use with the chute itemId and no target', () => {
    expect(
      resolveGameCommand('look in chute', chuteState(), chuteBundle()),
    ).toEqual({ kind: 'use', itemId: CHUTE_ID });
  });

  it('RC-CMD-02: "look inside chute" consumes inside as the mapping word', () => {
    expect(
      resolveGameCommand('look inside chute', chuteState(), chuteBundle()),
    ).toEqual({ kind: 'use', itemId: CHUTE_ID });
  });

  it('RC-CMD-03: "look into chute" consumes into as the mapping word', () => {
    expect(
      resolveGameCommand('look into chute', chuteState(), chuteBundle()),
    ).toEqual({ kind: 'use', itemId: CHUTE_ID });
  });

  it('RC-CMD-04: "look in the chute" drops one leading article before resolving', () => {
    expect(
      resolveGameCommand('look in the chute', chuteState(), chuteBundle()),
    ).toEqual({ kind: 'use', itemId: CHUTE_ID });
  });

  it('RC-CMD-05: "look in quux" stays look, never unknown, when nothing is named quux', () => {
    expect(
      resolveGameCommand('look in quux', chuteState(), chuteBundle()),
    ).toEqual({ kind: 'look' });
  });

  it('RC-CMD-06: "look in" with an empty remainder stays look without resolving', () => {
    expect(resolveGameCommand('look in', chuteState(), chuteBundle())).toEqual({
      kind: 'look',
    });
  });

  it('RC-CMD-07: "examine chute" stays examine and is not rerouted to use', () => {
    expect(
      resolveGameCommand('examine chute', chuteState(), chuteBundle()),
    ).toEqual({ kind: 'examine', targetId: CHUTE_ID });
  });

  it('RC-CMD-08: "look at chute" keeps the examine multiword alias', () => {
    expect(
      resolveGameCommand('look at chute', chuteState(), chuteBundle()),
    ).toEqual({ kind: 'examine', targetId: CHUTE_ID });
  });

  it('RC-CMD-09: "look in maid" stays look when the remainder resolves to an actor', () => {
    const state = chuteState({ npcs: { [MAID_ID]: maidState() } });
    const bundle = chuteBundle({ actors: [maidActor()] });
    // Harness guard: the phrase really resolves, to an actor ID.
    expect(createNameResolver().resolve('maid', state, bundle)).toBe(MAID_ID);
    expect(resolveGameCommand('look in maid', state, bundle)).toEqual({
      kind: 'look',
    });
  });

  it('RC-CMD-10: "look in section lights" stays look when the remainder resolves to scenery', () => {
    const state = chuteState({ roomId: WARP_WALK_ID });
    const bundle = withRoomScenery(chuteBundle(), WARP_WALK_ID, [
      generatedScenery(SECTION_LIGHTS_ID),
    ]);
    // Harness guard: the phrase really resolves, to a scenery ID.
    expect(createNameResolver().resolve('section lights', state, bundle)).toBe(
      SECTION_LIGHTS_ID,
    );
    expect(resolveGameCommand('look in section lights', state, bundle)).toEqual(
      {
        kind: 'look',
      },
    );
  });
});
