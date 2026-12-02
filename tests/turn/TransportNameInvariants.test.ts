// TN-10–TN-11: the display-name change is presentation only
// (content-bible.md §6; application-and-ui.md §5.1/§5.2/§6.1; architecture.md §5).
// Hidden-until-open, the one-owner rule, the permanent collection tally, the
// bold reveal, save/load and the parser command shapes are preserved.
import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import { createFromDto } from '../../src/core/GameState';
import { authoredGame, readSave } from '../fixtures/authored';
import { collectedFlag, revealLine } from '../fixtures/ducks';
import {
  CABINET_ID,
  CLIVE_ID,
  CLIVE_NAME,
  MATEO_ID,
  messagesOf,
  ownerCount,
  TAKE_CLIVE_LINE,
  transportActor,
  transportBundle,
  transportState,
} from '../fixtures/transportNames';

describe('transport display-name invariants (content-bible.md §6)', () => {
  it('TN-10: hidden, reveal, take, tally and save/load stay intact while the line changes', () => {
    const bundle = transportBundle();
    const closed = transportState({ cabinetItems: [CLIVE_ID] });
    const closedBefore = JSON.stringify({
      player: closed.player,
      rooms: closed.rooms,
      flags: closed.flags,
    });
    const { game: closedGame } = authoredGame({ bundle, state: closed });

    const closedEvents = closedGame.submit('take clive');
    expect(messagesOf(closedEvents)).toHaveLength(1);
    expect(closedEvents.some((event) => event.type === 'item-moved')).toBe(
      false,
    );
    expect(closed.player.inventory).not.toContain(CLIVE_ID);
    expect(closed.flags).not.toHaveProperty(collectedFlag(CLIVE_ID));
    expect(
      JSON.stringify({
        player: closed.player,
        rooms: closed.rooms,
        flags: closed.flags,
      }),
    ).toBe(closedBefore);

    const state = transportState({
      cabinetItems: [CLIVE_ID],
      unlocked: true,
    });
    const { game, storage } = authoredGame({ bundle, state });
    expect(messagesOf(game.submit('open practice cabinet'))).toContain(
      revealLine([CLIVE_NAME]),
    );
    expect(state.flags[`container-open:${CABINET_ID}`]).toBe(true);

    expect(messagesOf(game.submit('take clive'))).toContain(TAKE_CLIVE_LINE);
    expect(ownerCount(state, CLIVE_ID)).toBe(1);
    expect(state.flags).toHaveProperty(collectedFlag(CLIVE_ID), true);

    const { dto } = readSave(game, storage);
    const restoredState = createFromDto(dto.state);
    const restored = authoredGame({ bundle, state: restoredState });
    expect(restoredState.player.inventory).toContain(CLIVE_ID);
    expect(restoredState.flags).toHaveProperty(collectedFlag(CLIVE_ID), true);
    expect(restored.game.getViewData()).toHaveProperty('ducksCollected', 1);
  });

  it('TN-11: authored display names do not change command shapes or direction shortcuts', () => {
    const plain = transportBundle({
      actors: [transportActor({ id: MATEO_ID, aliases: ['mateo'] })],
    });
    const authored = transportBundle({
      actors: [
        transportActor({
          id: MATEO_ID,
          aliases: ['mateo'],
          displayName: 'Mateo',
        }),
      ],
    });
    const state = transportState({
      heldItems: [CLIVE_ID],
      actorIds: [MATEO_ID],
      open: true,
    });

    for (const raw of [
      'take clive',
      'put clive in practice cabinet',
      'give mateo clive',
      'show mateo clive',
    ]) {
      expect(
        resolveGameCommand(raw, state, authored),
        `the display field must not change ${raw}`,
      ).toEqual(resolveGameCommand(raw, state, plain));
    }
    for (const raw of ['give mateo clive', 'give clive to mateo']) {
      expect(resolveGameCommand(raw, state, authored), raw).toEqual({
        kind: 'give',
        actorId: MATEO_ID,
        itemId: CLIVE_ID,
      });
    }
    for (const raw of ['show mateo clive', 'show clive to mateo']) {
      expect(resolveGameCommand(raw, state, authored), raw).toEqual({
        kind: 'show',
        actorId: MATEO_ID,
        itemId: CLIVE_ID,
      });
    }
    for (const raw of ['give mateo phantom', 'show mateo phantom']) {
      expect(resolveGameCommand(raw, state, authored), raw).toEqual({
        kind: 'unseen-actor',
        actorId: MATEO_ID,
      });
    }
    expect(resolveGameCommand('n', state, authored)).toEqual({
      kind: 'go',
      direction: 'north',
    });
  });
});
