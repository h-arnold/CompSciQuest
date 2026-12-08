// Browser-facing room-entry acceptance translated to a deterministic Game +
// formatter integration test (E2E-1, ROOM-TEXT-04 and ROOM-TEXT-05).
import { describe, expect, it } from 'vitest';
import type { RoomDefinition } from '../../src/content/RoomDefinition';
import { formatEvent } from '../../src/ui/formatEvent';
import type { GameEvent, RoomSummary } from '../../src/core/events/GameEvent';
import { buildRoomSummary } from '../../src/core/locations/index';
import { roomEntryLines } from '../../src/core/RoomText';
import { createConditionEvaluator } from '../../src/core/rules/ConditionEvaluator';
import { createWorld } from '../../src/core/World';
import { FakeRandom } from '../fixtures/persistence';
import {
  authoredBundle,
  authoredGame,
  authoredState,
  messageTexts,
  readSave,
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

function transcript(events: readonly GameEvent[]): string[] {
  return events.flatMap((event) => formatEvent(event, authoredBundle));
}

interface ResolvedRoomProse {
  readonly prose: readonly string[];
  readonly names: readonly string[];
  readonly authoredIds: readonly string[];
}

// formatEvent() resolves room-description markers from the injected bundle
// before the formatter runs (approved entity-markers plan). These fixtures pin
// the resolved names, absent authored IDs and unchanged surrounding prose.
const RESOLVED_ROOM_PROSE: Readonly<Record<string, ResolvedRoomProse>> = {
  'room-network-hub': {
    prose: [
      'Around you, brass sockets crowd the hub',
      'Nobody unplugged it',
      'A fresh paper label on the north socket reads THE RULE MACHINE',
    ],
    names: [
      'The AI',
      'port label',
      'patch bay legend',
      'The Custodian',
      'master key',
      'change request form',
      'swatch book',
      'tenancy agreement',
    ],
    authoredIds: [
      'npc-the-ai',
      'item-port-label',
      'item-patch-bay-legend',
      'npc-custodian',
      'item-master-key',
      'item-change-form',
      'item-swatch-book',
      'item-tenancy-agreement',
    ],
  },
  'room-1-2-concourse': {
    prose: [
      'Words crowd the inside of the dome',
      'The mind map has no centre and no bottom',
      'The AI waits at the thickest part of the web',
    ],
    names: ['The AI', 'token note', 'section slate', 'dark sockets'],
    authoredIds: [
      'npc-the-ai',
      'item-token-note',
      'item-section-slate',
      'item-dark-sockets',
    ],
  },
  'room-relay-dock': {
    prose: [
      'A goods lift stands open in a bay of warm dust',
      'The clicks come from somewhere above',
      'A taped tag on the key reads SET EVERY SWITCH',
    ],
    names: ['Paper tape', 'winding key', 'interface plaque'],
    authoredIds: [
      'item-paper-tape',
      'item-clock-key',
      'item-assistance-interface-plaque',
    ],
  },
};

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
      const expected = RESOLVED_ROOM_PROSE[roomId];
      if (expected === undefined) {
        throw new Error(`No resolved-description fixture for '${roomId}'.`);
      }
      const firstSnippet = expected.prose[0] ?? '';
      const descriptionLine = lines.find((line) => line.includes(firstSnippet));
      expect(
        descriptionLine,
        'the formatted description line must be present',
      ).toBeDefined();
      for (const snippet of expected.prose) {
        expect(descriptionLine, `surrounding prose "${snippet}"`).toContain(
          snippet,
        );
      }
      for (const name of expected.names) {
        expect(descriptionLine, `resolved visible name "${name}"`).toContain(
          name,
        );
      }
      for (const id of expected.authoredIds) {
        expect(
          descriptionLine,
          `authored ID "${id}" must not survive`,
        ).not.toContain(id);
      }
      const summary = summaryOf(
        roomId,
        authoredState({
          roomId: 'room-arrival',
          flags: { 'tutorial-complete': true },
        }),
      );
      for (const line of roomEntryLines(summary).slice(3)) {
        expect(lines).toContain(line);
      }
      expect(lines).not.toContain(roomId);
    }
    const hallFixture = authoredGame({
      state: authoredState({
        roomId: 'room-switch-gallery',
        flags: { 'master-set': true },
      }),
    });
    const hallLines = transcript(hallFixture.game.submit('up'));
    // The retired direction sentence is gone from the description: the
    // generated location line carries wayfinding and the gated exits' shut
    // stateText notes carry the gate facts.
    for (const clue of [
      'SET EVERY SWITCH, THEN TAKE THE UP STAIR',
      'A route diagram painted on the floor shows five arches',
      'Shut until the carries are counted',
      'Shut until the marks are filed',
      'Shut until the vault is signed off',
      '**Down:** The Switch Gallery',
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
    const resolvedDescription = entered.room.description
      .replaceAll('${npc:npc-the-ai}', '${entity-npc:The AI}')
      .replaceAll('${item:item-port-label}', '${entity-item:port label}')
      .replaceAll(
        '${item:item-patch-bay-legend}',
        '${entity-item:patch bay legend}',
      )
      .replaceAll('${npc:npc-custodian}', '${entity-npc:The Custodian}')
      .replaceAll('${item:item-master-key}', '${entity-item:master key}')
      .replaceAll(
        '${item:item-change-form}',
        '${entity-item:change request form}',
      )
      .replaceAll('${item:item-swatch-book}', '${entity-item:swatch book}')
      .replaceAll(
        '${item:item-tenancy-agreement}',
        '${entity-item:tenancy agreement}',
      );

    const expected = roomEntryLines(entered.room).map((line) =>
      line === entered.room.description ? resolvedDescription : line,
    );
    expect(lines).toEqual(expected);
    expect(lines[0]).toBe(`## ${entered.room.title}`);
    expect(lines[1]).toBe('');
    expect(lines[2]).toBe(resolvedDescription);
    expect(lines[3]).toBe('Exits:');
    expect(lines).toHaveLength(4 + entered.room.locations.length);
    expect(lines.every((line) => typeof line === 'string')).toBe(true);
    expect(game.getViewData().position.roomId).toBe('room-network-hub');
  });

  it('E2E-1: every authored entry uses its catalogue summary and a room-entry hazard follows the description in one batch', () => {
    const { game, bus, storage, dependencies } = authoredGame();
    // Fixture precondition: the Assistance Ward checkpoint is complete, so the
    // hub's gated east exit is open (walkthrough §3 gate table). No ward
    // commands are added to this room-entry transcript.
    const baseState = authoredState({ flags: { 'tutorial-complete': true } });
    game.continueGame(dependencies.saveManager.buildDto(baseState));
    const boot = bus.batches.at(-1) ?? [];
    expect(boot.filter((event) => event.type === 'room-entered')).toEqual([
      { type: 'room-entered', room: summaryOf('room-arrival', baseState) },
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
      room: summaryOf('room-network-hub', baseState),
    });
    expect(dockRoom).toContainEqual({
      type: 'room-entered',
      room: summaryOf('room-relay-dock', baseState),
    });
    expect(backToHub).toContainEqual({
      type: 'room-entered',
      room: summaryOf('room-network-hub', baseState),
    });
    // Reach the Relay Dock first (through the dome), then take `up`; the dome
    // has no `up`.
    game.submit('east');
    game.submit('east');
    // The accepted overheat fires on entering the Switch Gallery without the
    // cooling flag or the winding key, and returns the player to the hall.
    const hazardBatch = game.submit('up');
    // The five Relay Tower gates are no longer described in the Relay Hall's
    // painted route diagram. The description keeps the route clues, each gated
    // exit's shut stateText carries its gate fact, and the exits carry the
    // wayfinding that the generated location line renders. Assert every clue
    // against the catalogue record of that room.
    const hall = authoredBundle.rooms.getById('room-relay-hall');
    if (hall === undefined) {
      throw new Error('The authored Relay Hall is missing from the catalogue.');
    }
    for (const clue of [
      'SET EVERY SWITCH, THEN TAKE THE UP STAIR',
      'A route diagram painted on the floor shows five arches',
      'The paper tape says every arch is earned.',
    ]) {
      expect(allRoomText(hall.description)).toContain(clue);
    }
    const shutNotes = hall.exits.map((exit) => exit.stateText?.shut ?? '');
    for (const note of [
      'Shut until the carries are counted',
      'Shut until the marks are filed',
      'Shut until the vault is signed off',
    ]) {
      expect(shutNotes).toContain(note);
    }
    expect(
      hall.exits.find((exit) => exit.direction === 'down')?.targetRoomId,
    ).toBe('room-switch-gallery');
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
      room: summaryOf('room-switch-gallery', baseState),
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

    const disarmedState = authoredState({
      roomId: hall.id,
      flags: disarmed.state.flags,
    });
    const gatedExits = hall.exits.filter(
      (exit) => exit.preconditions.length > 0,
    );
    expect(gatedExits).toHaveLength(3);
    for (const exit of gatedExits) {
      const batch = game.submit(exit.direction);
      expect(batch).toContainEqual({
        type: 'room-entered',
        room: summaryOf(exit.targetRoomId, disarmedState),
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
