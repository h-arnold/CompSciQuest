// NS-18/NS-19: regression guards for the article seam and for talk-to
// (application-and-ui.md §5.2). Both are expected GREEN before the feature:
// exactly one leading article is stripped at the command seam, and a scenery
// name never opens a conversation. They stay as guards after the refactor.
// Fixtures are the shared in-memory parser bundle; no authored YAML, storage,
// clock, random source or network is read.
import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import type { ContentBundle } from '../../src/content/ContentBundle';
import { createNameResolver } from '../../src/core/commands/NameResolver';
import { resolveScenery } from '../../src/core/commands/InteractionRules';
import { makeParserBundle, makeParserState } from '../fixtures/parser';
import { generatedScenery, withRoomScenery } from '../fixtures/scenery';

const COLOUR_COURT = 'room-colour-court';

// The colour-court card carries the case rail the deleted code-owned table
// used to supply; the real generated entry keeps its ID, aliases and prose.
function colourCourtBundle(): ContentBundle {
  return withRoomScenery(makeParserBundle(), COLOUR_COURT, [
    generatedScenery('scenery-case-rail'),
  ]);
}

function colourCourtState(): ReturnType<typeof makeParserState> {
  return makeParserState({
    player: {
      position: {
        worldId: 'world-stub',
        areaId: 'area-stub',
        roomId: COLOUR_COURT,
      },
      inventory: [],
      lives: 3,
    },
  });
}

describe('NS-18: a scenery name never opens a conversation', () => {
  it('NS-18: talk to rail keeps the standard unknown reply when rail is scenery', () => {
    const state = colourCourtState();
    const bundle = colourCourtBundle();

    // Harness guard: `rail` is an exact-head match for the room's case rail,
    // so the unknown reply below is the actor check, not a plain miss.
    expect(resolveScenery('rail', state, bundle)).toBe('scenery-case-rail');
    expect(resolveGameCommand('talk to rail', state, bundle)).toEqual({
      kind: 'unknown',
      raw: 'talk to rail',
    });
  });
});

describe('NS-19: exactly one leading article is stripped', () => {
  it('NS-19: talk to the warden strips one article and neither resolver strips again', () => {
    const bundle = colourCourtBundle();
    const state = makeParserState({
      npcs: {
        'npc-1': {
          stateId: 'idle',
          knownTopics: [],
          inventory: [],
          topicUses: {},
        },
      },
    });

    expect(resolveGameCommand('talk to guide', state, bundle)).toEqual({
      kind: 'talk-to',
      actorId: 'npc-1',
    });
    expect(
      resolveGameCommand('talk to the guide', state, bundle),
      'one article is dropped at the seam',
    ).toEqual({ kind: 'talk-to', actorId: 'npc-1' });
    expect(
      resolveGameCommand('talk to the the guide', state, bundle),
      'a doubled article is not stripped twice',
    ).toEqual({ kind: 'unknown', raw: 'talk to the the guide' });
    expect(
      createNameResolver().resolve('the guide', state, bundle),
      'NameResolver never strips',
    ).toBeUndefined();

    const court = colourCourtState();
    expect(resolveScenery('rail', court, bundle)).toBe('scenery-case-rail');
    expect(
      resolveScenery('the rail', court, bundle),
      'the scenery fallback never strips',
    ).toBeUndefined();
    expect(resolveGameCommand('examine the rail', court, bundle)).toEqual({
      kind: 'examine',
      targetId: 'scenery-case-rail',
    });
  });
});
