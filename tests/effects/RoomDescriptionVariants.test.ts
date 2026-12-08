// Red tests for conditional room descriptions (feature-32 S3;
// docs/feature-plans/conditional-text.md §Read sites and §Sequence step 3;
// docs/developer/application-and-ui.md §6.1, §6.2; docs/developer/shared-rules.md
// §5; branch-matrix CT-ROOM-01…13). Room descriptions resolve through
// selectText with the neutral context in buildRoomSummary(), the move writes
// the destination before building the summary while the area life gate still
// reads the departed position, and World.getRoom is deleted. Content is built
// directly here, bypassing authoring validation, so the self-visit snapshot
// cases (CT-ROOM-07/08) can construct the shape validation rejects.
import { describe, expect, expectTypeOf, it } from 'vitest';
import { initialBatch } from '../../src/application/game/viewBuilders';
import { createEffectApplier } from '../../src/core/effects/EffectApplier';
import { applyMovePlayer } from '../../src/core/effects/MovePlayerEffect';
import type { Exit } from '../../src/core/Exit';
import { lookHandler } from '../../src/core/commands/verbs/worldHandlers';
import { buildRoomSummary } from '../../src/core/locations/index';
import type { TurnContext } from '../../src/core/TurnContext';
import type { World } from '../../src/core/World';
import { formatEvent } from '../../src/ui/formatEvent';
import { authoredGame } from '../fixtures/authored';
import { FakeRandom } from '../fixtures/persistence';
import {
  AREA_A,
  AREA_B,
  CROSSED_ID,
  LIT_FLAG,
  LIVES_BEFORE,
  LIVES_ON_ARRIVAL,
  MARKER_ID,
  PLAIN_ID,
  SAME_ID,
  START_ID,
  WORLD_ID,
  ctBundle,
  ctState,
  lookMessageOf,
  roomEnteredOf,
  worldFor,
} from '../fixtures/conditionalRooms';

describe('conditional room descriptions (feature-32 S3)', () => {
  it('CT-ROOM-01: move-player extraction preserves current move behaviour through the canonical applier', () => {
    // Extraction equivalence (conditional-text.md §Read sites): the exact
    // applier output for a plain room is unchanged, and a direct
    // applyMovePlayer() call returns the plan-specified
    // {roomEvent, previous, pair} — previous a copy of the departed
    // position, pair the destination area pair, roomEvent the same
    // room-entered event the applier path emits. The write/summary order
    // itself is pinned by CT-ROOM-04/05, not here.
    const bundle = ctBundle();
    const state = ctState({ roomId: START_ID });
    const events = createEffectApplier(state, {
      bundle,
      world: worldFor(bundle),
      random: new FakeRandom([0]),
    }).apply({ kind: 'move-player', roomId: PLAIN_ID, reason: 'go' });

    expect(events).toEqual([
      {
        type: 'room-entered',
        room: {
          id: PLAIN_ID,
          title: 'Plain Room',
          description: 'Plain room description.',
          locations: [
            {
              direction: 'down',
              state: 'open',
              name: 'Start Room',
              emoji: '🔓',
            },
          ],
        },
      },
    ]);
    expect(state.player.position).toEqual({
      worldId: WORLD_ID,
      areaId: AREA_A,
      roomId: PLAIN_ID,
    });

    const directState = ctState({ roomId: START_ID });
    const departedPosition = directState.player.position;
    const result = applyMovePlayer(
      directState,
      { kind: 'move-player', roomId: PLAIN_ID, reason: 'go' },
      bundle,
      worldFor(bundle),
    );

    expect(result.previous).toEqual({
      worldId: WORLD_ID,
      areaId: AREA_A,
      roomId: START_ID,
    });
    expect(result.previous).not.toBe(departedPosition);
    expect(result.previous).not.toBe(directState.player.position);
    expect(result.pair).toEqual({ worldId: WORLD_ID, areaId: AREA_A });
    expect(result.roomEvent).toEqual(events[0]);
    expect(result.roomEvent.room.id).toBe(PLAIN_ID);
    expect(directState.player.position).toEqual({
      worldId: WORLD_ID,
      areaId: AREA_A,
      roomId: PLAIN_ID,
    });
  });

  it('CT-ROOM-02: boot initialBatch resolves the start room block description and classifies exits', () => {
    const bundle = ctBundle();
    const state = ctState({ roomId: SAME_ID, flags: { [LIT_FLAG]: true } });

    const batch = initialBatch(state, bundle, worldFor(bundle));

    expect(batch).toEqual([
      {
        type: 'room-entered',
        room: {
          id: SAME_ID,
          title: 'Same Room',
          description: 'Same room, lamp lit.',
          locations: [
            {
              direction: 'west',
              state: 'open',
              name: 'Start Room',
              emoji: '🔓',
              note: 'Back to start, open',
            },
          ],
        },
      },
    ]);
  });

  it('CT-ROOM-03: look after the flag is set resolves the variant in the shared room-entry shape', () => {
    const bundle = ctBundle();
    const state = ctState({ roomId: SAME_ID, flags: { [LIT_FLAG]: true } });
    const context: TurnContext = {
      turn: state.turn,
      state,
      bundle,
      random: new FakeRandom([0]),
      command: { kind: 'look' },
    };

    const effects = lookHandler({ kind: 'look' }, context);
    const [effect] = effects;
    if (effect === undefined || effect.kind !== 'message') {
      throw new Error('look must produce one message effect.');
    }

    expect(effect.roomDescription).toBe(true);
    expect(effect.lines).toEqual([
      '## Same Room',
      '',
      'Same room, lamp lit.',
      'Exits:',
      '🔓**West:** Start Room - *Back to start, open*',
    ]);
  });

  it('CT-ROOM-04: a move summary resolves the entered-room in-room variant against the entered room', () => {
    const bundle = ctBundle();
    const state = ctState({ roomId: START_ID });
    const events = createEffectApplier(state, {
      bundle,
      world: worldFor(bundle),
      random: new FakeRandom([0]),
    }).apply({ kind: 'move-player', roomId: CROSSED_ID, reason: 'go' });

    const room = roomEnteredOf(events);
    expect(room.id).toBe(CROSSED_ID);
    expect(room.description).toBe('Crossed room, entered now.');
    expect(state.player.position.roomId).toBe(CROSSED_ID);
  });

  it('CT-ROOM-05: a cross-area move emits lives-changed from the departed area while the summary reads the entered room', () => {
    const bundle = ctBundle();
    const state = ctState({ roomId: START_ID });
    const events = createEffectApplier(state, {
      bundle,
      world: worldFor(bundle),
      random: new FakeRandom([0]),
    }).apply({ kind: 'move-player', roomId: CROSSED_ID, reason: 'go' });

    expect(events.map((event) => event.type)).toEqual([
      'room-entered',
      'lives-changed',
    ]);
    expect(events.at(-1)).toEqual({
      type: 'lives-changed',
      lives: LIVES_ON_ARRIVAL,
    });
    expect(roomEnteredOf(events).description).toBe(
      'Crossed room, entered now.',
    );
    expect(state.player.lives).toBe(LIVES_ON_ARRIVAL);
    expect(state.player.position).toEqual({
      worldId: WORLD_ID,
      areaId: AREA_B,
      roomId: CROSSED_ID,
    });
  });

  it('CT-ROOM-06: a same-area move resolves the entered variant and emits no lives-changed', () => {
    const bundle = ctBundle();
    const state = ctState({
      roomId: START_ID,
      flags: { [LIT_FLAG]: true },
    });
    const flagsBefore = { ...state.flags };
    const events = createEffectApplier(state, {
      bundle,
      world: worldFor(bundle),
      random: new FakeRandom([0]),
    }).apply({ kind: 'move-player', roomId: SAME_ID, reason: 'go' });

    expect(events.map((event) => event.type)).toEqual(['room-entered']);
    expect(roomEnteredOf(events).description).toBe('Same room, lamp lit.');
    expect(state.player.lives).toBe(LIVES_BEFORE);
    expect(state.flags).toEqual(flagsBefore);
    expect(state.player.position.roomId).toBe(SAME_ID);
  });

  it('CT-ROOM-07: the move summary reads the entered-room visited variant pre-entry and a later look reads it post-entry', () => {
    const bundle = ctBundle();
    const { game } = authoredGame({
      bundle,
      state: ctState({ roomId: START_ID }),
    });

    const moveRoom = roomEnteredOf(game.submit('north'));
    expect(moveRoom.description).toBe('Snapshot room, first sight.');

    const looked = lookMessageOf(game.submit('look'));
    expect(looked.lines?.at(2)).toBe('Snapshot room, second sight.');
  });

  it('CT-ROOM-08: the move summary exit state reads the entered-room visited precondition pre-entry and a later look reads it post-entry', () => {
    const bundle = ctBundle();
    const { game } = authoredGame({
      bundle,
      state: ctState({ roomId: START_ID }),
    });

    const moveRoom = roomEnteredOf(game.submit('north'));
    const moveEast = moveRoom.locations.find(
      (location) => location.direction === 'east',
    );
    expect(moveEast).toEqual({
      direction: 'east',
      state: 'shut',
      name: 'Start Room',
      emoji: '🔒',
      note: 'Snapshot doorway shut',
    });

    const looked = lookMessageOf(game.submit('look'));
    expect(looked.lines?.at(-1)).toBe(
      '🔓**East:** Start Room - *Snapshot doorway open*',
    );
  });

  it('CT-ROOM-09: the degraded bundle-without-world summary resolves the description and has empty exits', () => {
    const bundle = ctBundle();
    const state = ctState({ roomId: SAME_ID, flags: { [LIT_FLAG]: true } });

    const summary = buildRoomSummary({
      roomId: SAME_ID,
      state,
      bundle,
      world: undefined,
    });

    expect(summary).toEqual({
      id: SAME_ID,
      title: 'Same Room',
      description: 'Same room, lamp lit.',
      locations: [],
    });
  });

  it('CT-ROOM-10: a room-not-found summary keeps the empty description and empty locations', () => {
    const bundle = ctBundle();
    const state = ctState({ roomId: START_ID });

    const summary = buildRoomSummary({
      roomId: 'room-ct-missing',
      state,
      bundle,
      world: worldFor(bundle),
    });

    expect(summary).toEqual({
      id: 'room-ct-missing',
      title: 'room-ct-missing',
      description: '',
      locations: [],
    });
  });

  it('CT-ROOM-11: exit stateText notes stay keyed only by location state beside a variant description', () => {
    const bundle = ctBundle();
    const world = worldFor(bundle);
    const lit = buildRoomSummary({
      roomId: SAME_ID,
      state: ctState({ roomId: SAME_ID, flags: { [LIT_FLAG]: true } }),
      bundle,
      world,
    });
    const dark = buildRoomSummary({
      roomId: SAME_ID,
      state: ctState({ roomId: SAME_ID }),
      bundle,
      world,
    });

    expect(lit.description).toBe('Same room, lamp lit.');
    expect(dark.description).toBe('Same room, lamp dark.');
    expect(lit.locations).toEqual([
      {
        direction: 'west',
        state: 'open',
        name: 'Start Room',
        emoji: '🔓',
        note: 'Back to start, open',
      },
    ]);
    expect(dark.locations).toEqual(lit.locations);
  });

  it('CT-ROOM-12: an entity marker inside the resolved variant renders at look exactly as in the base text', () => {
    const bundle = ctBundle();
    const litState = ctState({
      roomId: MARKER_ID,
      flags: { [LIT_FLAG]: true },
    });
    const litContext: TurnContext = {
      turn: litState.turn,
      state: litState,
      bundle,
      random: new FakeRandom([0]),
      command: { kind: 'look' },
    };
    const [litEffect] = lookHandler({ kind: 'look' }, litContext);
    if (litEffect === undefined || litEffect.kind !== 'message') {
      throw new Error('look must produce one message effect.');
    }
    expect(litEffect.lines?.at(2)).toBe(
      'The lit room holds the ${item:lamp} on its bench.',
    );
    const litEvents = createEffectApplier(litState, {
      bundle,
      world: worldFor(bundle),
      random: new FakeRandom([0]),
    }).apply(litEffect);
    const litLines = formatEvent(litEvents[0]!, bundle);
    expect(litLines.at(2)).toBe(
      'The lit room holds the ${entity-item:Lamp} on its bench.',
    );
    expect(litLines.join('\n')).not.toContain('${item:');

    const darkState = ctState({ roomId: MARKER_ID });
    const darkContext: TurnContext = {
      turn: darkState.turn,
      state: darkState,
      bundle,
      random: new FakeRandom([0]),
      command: { kind: 'look' },
    };
    const [darkEffect] = lookHandler({ kind: 'look' }, darkContext);
    if (darkEffect === undefined || darkEffect.kind !== 'message') {
      throw new Error('look must produce one message effect.');
    }
    expect(darkEffect.lines?.at(2)).toBe(
      'The dark room holds the ${item:lamp} on its bench.',
    );
    const darkEvents = createEffectApplier(darkState, {
      bundle,
      world: worldFor(bundle),
      random: new FakeRandom([0]),
    }).apply(darkEffect);
    const darkLines = formatEvent(darkEvents[0]!, bundle);
    expect(darkLines.at(2)).toBe(
      'The dark room holds the ${entity-item:Lamp} on its bench.',
    );
    expect(darkLines.join('\n')).not.toContain('${item:');
  });

  it('CT-ROOM-13: createWorld no longer exposes getRoom and canTraverse is unchanged', () => {
    type GetRoomAbsent = 'getRoom' extends keyof World ? false : true;
    expectTypeOf<GetRoomAbsent>().toEqualTypeOf<true>();

    const bundle = ctBundle();
    const world = worldFor(bundle);
    expect('getRoom' in world).toBe(false);
    expect(Object.keys(world)).toEqual(['canTraverse']);

    const gatedExit: Exit = {
      direction: 'east',
      targetRoomId: START_ID,
      preconditions: [{ kind: 'flag-set', flag: LIT_FLAG }],
    };
    expect(
      world.canTraverse(
        gatedExit,
        ctState({ roomId: START_ID, flags: { [LIT_FLAG]: true } }),
      ),
    ).toBe(true);
    expect(world.canTraverse(gatedExit, ctState({ roomId: START_ID }))).toBe(
      false,
    );
  });
});
