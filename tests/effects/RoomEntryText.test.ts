// Catalogue-derived room summaries from application-and-ui.md §3.1/§3.2/§6/§9
// and the accepted V4 trace in walkthrough.md §2/§3.
import { describe, expect, it } from 'vitest';
import type { RoomDefinition } from '../../src/content/RoomDefinition';
import { createEffectApplier } from '../../src/core/effects/EffectApplier';
import type { RoomSummary } from '../../src/core/events/GameEvent';
import { buildRoomSummary } from '../../src/core/locations/index';
import { createConditionEvaluator } from '../../src/core/rules/ConditionEvaluator';
import { createWorld } from '../../src/core/World';
import { FakeRandom } from '../fixtures/persistence';
import {
  authoredBundle,
  authoredGame,
  authoredState,
} from '../fixtures/authored';

// CT-ROOM type flip: RoomDefinition.description becomes ConditionalText in
// S3, so catalogue completeness checks read every authored text (plain string,
// or block default plus variant texts) instead of assuming a plain string.
function allRoomText(description: RoomDefinition['description']): string {
  return typeof description === 'string'
    ? description
    : [
        description.default,
        ...description.variants.map((variant) => variant.text),
      ].join('\n');
}

function summaryOf(roomId: string, state = authoredState()): RoomSummary {
  const world = createWorld({
    bundle: authoredBundle,
    evaluator: createConditionEvaluator(),
    random: new FakeRandom([0]),
  });
  return buildRoomSummary({ roomId, state, bundle: authoredBundle, world });
}

describe('authored room-entry summaries', () => {
  it('ROOM-TEXT-01: move-player emits the catalogue title, description and exits and updates the player position', () => {
    const state = authoredState({ roomId: 'room-arrival' });
    const random = new FakeRandom([0]);
    const world = createWorld({
      bundle: authoredBundle,
      evaluator: createConditionEvaluator(),
      random,
    });
    const dependencies = {
      random,
      bundle: authoredBundle,
      world,
    };
    const applier = createEffectApplier(state, dependencies);

    const events = applier.apply({
      kind: 'move-player',
      roomId: 'room-network-hub',
      reason: 'go',
    });

    expect(events).toEqual([
      { type: 'room-entered', room: summaryOf('room-network-hub', state) },
    ]);
    expect(state.player.position.roomId).toBe('room-network-hub');
  });

  it('ROOM-TEXT-02: boot and movement produce the same summary from the injected catalogue', () => {
    const { game, bus } = authoredGame();
    game.newGame();
    const boot = bus.batches
      .at(-1)
      ?.find((event) => event.type === 'room-entered');
    bus.batches.length = 0;

    const movementBatch = game.submit('east');
    const movement = movementBatch.find(
      (event) => event.type === 'room-entered',
    );

    expect(boot).toEqual({
      type: 'room-entered',
      room: summaryOf('room-arrival'),
    });
    expect(movement).toEqual({
      type: 'room-entered',
      room: summaryOf('room-network-hub'),
    });
    expect(movement).not.toEqual(boot);
    expect(bus.batches).toEqual([movementBatch]);
  });

  it('ROOM-TEXT-03: the authored gate description and exit notes carry every Relay Tower route clue and the navigation-only hub uses its own summary', () => {
    // The accepted Relay Hall is the hub of five arches. Each clue below is
    // copied verbatim from room-relay-hall in the generated bundle: the
    // description keeps the route clues, each gated exit's shut stateText
    // carries its gate fact, and the down exit carries the wayfinding, so the
    // completeness assertion still checks every route, not a retired subset.
    const hall = authoredBundle.rooms.getById('room-relay-hall');
    if (hall === undefined) {
      throw new Error('The authored Relay Hall is missing from the catalogue.');
    }
    const description = allRoomText(hall.description);
    for (const clue of [
      'USE THE WINDING KEY ON THE OPERATING LEVER, THEN TAKE THE UP STAIR',
      'A floor diagram shows five ways out.',
      'A strip of tape reads A stuck lamp drips carried ones into a tray.',
    ]) {
      expect(
        description,
        `the Relay Hall description must carry: ${clue}`,
      ).toContain(clue);
    }
    const shutNotes = hall.exits.map((exit) => exit.stateText?.shut ?? '');
    for (const note of [
      'Shut until the carry token is used on the carry lamp on the counting deck',
      'Shut until the stamp pad, glyph tile and colour code chip actions are done',
      'Shut until a clean sample is taken and the shelves are sealed',
    ]) {
      expect(shutNotes, `a Relay Hall exit note must carry: ${note}`).toContain(
        note,
      );
    }
    expect(
      hall.exits.find((exit) => exit.direction === 'down')?.targetRoomId,
    ).toBe('room-switch-gallery');

    const { game } = authoredGame({
      state: authoredState({ roomId: 'room-arrival' }),
    });
    const entered = game
      .submit('east')
      .find((event) => event.type === 'room-entered');

    expect(entered).toEqual({
      type: 'room-entered',
      room: summaryOf('room-network-hub'),
    });
  });
});
