// Browser-facing room-entry acceptance translated to a deterministic Game +
// formatter integration test (E2E-1, ROOM-TEXT-04 and ROOM-TEXT-05).
import { describe, expect, it } from 'vitest';
import { formatEvent } from '../../src/ui/formatEvent';
import type { GameEvent, RoomSummary } from '../../src/core/events/GameEvent';
import {
  authoredBundle,
  authoredGame,
  authoredState,
  messageTexts,
  readSave,
} from '../fixtures/authored';

function summaryOf(roomId: string): RoomSummary {
  const room = authoredBundle.rooms.getById(roomId);
  if (room === undefined) {
    throw new Error(`Authored room '${roomId}' is missing from the catalogue.`);
  }
  return {
    id: room.id,
    title: room.title,
    description: room.description,
    exits: room.exits.map((exit) => exit.direction),
  };
}

function transcript(events: readonly GameEvent[]): string[] {
  return events.flatMap((event) => formatEvent(event, authoredBundle));
}

describe('authored room-entry transcript', () => {
  it('ROOM-TEXT-04: east and west render catalogue titles, descriptions and exits rather than raw room IDs', () => {
    // The hub's east socket opens on the Lexicon Dome once the ward mark is
    // recorded; the dome's ungated east exit reaches the Relay Dock. The
    // retired entry interface has no accepted equivalent.
    const { game } = authoredGame({
      state: authoredState({
        roomId: 'room-arrival',
        flags: { 'tutorial-complete': true },
      }),
    });
    const hubBatch = game.submit('east');
    // The hub's east socket opens into the Lexicon Dome; the dome's ungated
    // east exit then reaches the Relay Dock (walkthrough §2 C2.12-13, §4.1).
    const domeBatch = game.submit('east');
    const dockBatch = game.submit('east');
    const domeReturnBatch = game.submit('west');
    const returnBatch = game.submit('west');
    const lines = transcript([
      ...hubBatch,
      ...domeBatch,
      ...dockBatch,
      ...domeReturnBatch,
      ...returnBatch,
    ]);

    for (const roomId of [
      'room-network-hub',
      'room-1-2-concourse',
      'room-relay-dock',
    ]) {
      const room = authoredBundle.rooms.getById(roomId);
      if (room === undefined) {
        throw new Error(
          `Authored room '${roomId}' is missing from the catalogue.`,
        );
      }
      expect(lines).toContain(`## ${room.title}`);
      expect(lines).toContain(room.description);
      expect(lines).toContain(
        `Exits: ${room.exits.map((exit) => exit.direction).join(', ')}`,
      );
      expect(lines).not.toContain(roomId);
    }
    const hallFixture = authoredGame({
      state: authoredState({
        roomId: 'room-switch-gallery',
        flags: { 'master-set': true },
      }),
    });
    const hallLines = transcript(hallFixture.game.submit('up'));
    for (const clue of [
      'SET EVERY SWITCH, THEN TAKE THE UP STAIR',
      'A route diagram painted on the floor shows five arches',
      'the carries are counted',
      'the marks are filed',
      'the vault is signed off',
      'The way down returns to the gallery',
      'The paper tape says every arch is earned.',
    ]) {
      expect(hallLines.join('\n')).toContain(clue);
    }
  });

  it('MD-STATUS-01: a turn-supplied room event formats as level-two heading, blank line, description and Exits while panels use view data', () => {
    const { game } = authoredGame({
      state: authoredState({ roomId: 'room-arrival' }),
    });
    const batch = game.submit('east');
    const entered = batch.find((event) => event.type === 'room-entered');
    if (entered?.type !== 'room-entered') {
      throw new Error(
        'Movement must supply a room-entered event to the formatter.',
      );
    }

    const lines = formatEvent(entered, authoredBundle);

    expect(lines).toEqual([
      `## ${entered.room.title}`,
      '',
      entered.room.description,
      `Exits: ${entered.room.exits.join(', ')}`,
    ]);
    expect(lines).toHaveLength(4);
    expect(lines.every((line) => typeof line === 'string')).toBe(true);
    expect(game.getViewData().position.roomId).toBe('room-network-hub');
  });

  it('E2E-1: every authored entry uses its catalogue summary and a room-entry hazard follows the description in one batch', () => {
    const { game, bus, storage, dependencies } = authoredGame();
    // Fixture precondition: the Assistance Ward checkpoint is complete, so the
    // hub's gated east exit is open (walkthrough §3 gate table). No ward
    // commands are added to this room-entry transcript.
    game.continueGame(
      dependencies.saveManager.buildDto(
        authoredState({ flags: { 'tutorial-complete': true } }),
      ),
    );
    const boot = bus.batches.at(-1) ?? [];
    expect(boot.filter((event) => event.type === 'room-entered')).toEqual([
      { type: 'room-entered', room: summaryOf('room-arrival') },
    ]);
    bus.batches.length = 0;

    const hub = game.submit('east');
    // The hub's east socket opens into the Lexicon Dome (walkthrough §2 C2.12);
    // the dome's ungated east exit then reaches the Relay Dock (§4.1).
    game.submit('east');
    const dockRoom = game.submit('east');
    // The dock's west returns to the dome, and the dome's ungated west returns
    // to the hub.
    game.submit('west');
    const backToHub = game.submit('west');
    expect(hub).toContainEqual({
      type: 'room-entered',
      room: summaryOf('room-network-hub'),
    });
    expect(dockRoom).toContainEqual({
      type: 'room-entered',
      room: summaryOf('room-relay-dock'),
    });
    expect(backToHub).toContainEqual({
      type: 'room-entered',
      room: summaryOf('room-network-hub'),
    });
    // Reach the Relay Dock first (through the dome), then take `up`; the dome
    // has no `up`.
    game.submit('east');
    game.submit('east');
    // The accepted overheat fires on entering the Switch Gallery without the
    // cooling flag or the winding key, and returns the player to the hall.
    const hazardBatch = game.submit('up');
    // The five Relay Tower gates are described in the Relay Hall's painted
    // route diagram, not in the Switch Gallery entry text. Assert every clue
    // against the catalogue description of that room.
    const hall = authoredBundle.rooms.getById('room-relay-hall');
    if (hall === undefined) {
      throw new Error('The authored Relay Hall is missing from the catalogue.');
    }
    for (const clue of [
      'SET EVERY SWITCH, THEN TAKE THE UP STAIR',
      'A route diagram painted on the floor shows five arches',
      'the carries are counted',
      'the marks are filed',
      'the vault is signed off',
      'The way down returns to the gallery',
      'The paper tape says every arch is earned.',
    ]) {
      expect(hall.description).toContain(clue);
    }
    const enteredIndex = hazardBatch.findIndex(
      (event) => event.type === 'room-entered',
    );
    const hazardIndex = hazardBatch.findIndex(
      (event) => event.type === 'hazard-triggered',
    );
    expect(enteredIndex).toBeGreaterThanOrEqual(0);
    expect(hazardIndex).toBeGreaterThan(enteredIndex);
    expect(hazardBatch[enteredIndex]).toEqual({
      type: 'room-entered',
      room: summaryOf('room-switch-gallery'),
    });
    const hazardLines = transcript(hazardBatch);
    expect(hazardLines.indexOf('## The Switch Gallery')).toBeLessThan(
      hazardLines.findIndex((line) => line.startsWith('Heat haze rolls')),
    );
    expect(bus.batches.at(-1)).toEqual(hazardBatch);

    const saved = readSave(game, storage);
    const disarmed = {
      ...saved.dto,
      state: {
        ...saved.dto.state,
        flags: {
          ...saved.dto.state.flags,
          'gallery-cooled': true,
          'capacity-sealed': true,
          'glyphs-verified': true,
          'master-set': true,
          'counting-done': true,
          'marks-done': true,
          'signals-done': true,
          'archive-packed': true,
        },
      },
    };
    game.continueGame(disarmed);
    bus.batches.length = 0;

    const gatedExits = hall.exits.filter(
      (exit) => exit.preconditions.length > 0,
    );
    expect(gatedExits).toHaveLength(3);
    for (const exit of gatedExits) {
      const batch = game.submit(exit.direction);
      expect(batch).toContainEqual({
        type: 'room-entered',
        room: summaryOf(exit.targetRoomId),
      });
      const spoke = authoredBundle.rooms.getById(exit.targetRoomId);
      const returnExit = spoke?.exits[0];
      if (returnExit === undefined) {
        throw new Error(
          `Authored spoke '${exit.targetRoomId}' has no return exit.`,
        );
      }
      game.submit(returnExit.direction);
    }
    expect(messageTexts(hazardBatch).length).toBeGreaterThan(0);
  });
});
