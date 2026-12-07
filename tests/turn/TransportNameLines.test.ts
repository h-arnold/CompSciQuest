// TN-04–TN-07: item article rules and actor display names on the three
// transport lines (application-and-ui.md §5.1/§5.3/§6.1).
// All lines are pinned once in tests/fixtures/transportNames.ts. State and
// events come from authoredGame with injected in-memory content and fakes.
import { describe, expect, it } from 'vitest';
import type { GameEvent } from '../../src/core/events/GameEvent';
import { authoredGame } from '../fixtures/authored';
import {
  BLOCK_ID,
  CABINET_ID,
  CLIVE_ID,
  HAND_AI_LINE,
  HAND_MATEO_LINE,
  HAND_PUPIL_LINE,
  LEGEND_ID,
  messagesOf,
  MATEO_ID,
  AI_ID,
  PUPIL_ID,
  PUT_BLOCK_LINE,
  PUT_CLIVE_LINE,
  PUT_FALLBACK_LINE,
  PUT_LEGEND_LINE,
  SHOW_AI_LINE,
  SHOW_MATEO_LINE,
  SHOW_PUPIL_LINE,
  TAKE_BLOCK_LINE,
  TAKE_CLIVE_LINE,
  transportActor,
  transportBundle,
  transportState,
  type TransportActorDefinition,
} from '../fixtures/transportNames';

const HANDOVER_CASES: readonly {
  readonly name: string;
  readonly actor: TransportActorDefinition;
  readonly alias: string;
  readonly line: string;
  readonly showLine: string;
}[] = [
  {
    name: 'authored Mateo',
    actor: transportActor({
      id: MATEO_ID,
      aliases: ['mateo'],
      displayName: 'Mateo',
    }),
    alias: 'mateo',
    line: HAND_MATEO_LINE,
    showLine: SHOW_MATEO_LINE,
  },
  {
    name: 'authored the AI',
    actor: transportActor({
      id: AI_ID,
      aliases: ['ai'],
      displayName: 'the AI',
    }),
    alias: 'ai',
    line: HAND_AI_LINE,
    showLine: SHOW_AI_LINE,
  },
  {
    name: 'authored multi-word role',
    actor: transportActor({
      id: PUPIL_ID,
      aliases: ['former pupil'],
      displayName: 'the former pupil',
    }),
    alias: 'former pupil',
    line: HAND_PUPIL_LINE,
    showLine: SHOW_PUPIL_LINE,
  },
];

function movedCount(events: readonly GameEvent[], itemId: string): number {
  return events.filter(
    (event) =>
      event.type === 'item-moved' &&
      event.itemId === itemId &&
      event.fromOwnerId === 'player',
  ).length;
}

function movesTo(
  events: readonly GameEvent[],
  itemId: string,
  actorId: string,
): number {
  return events.filter(
    (event) =>
      event.type === 'item-moved' &&
      event.itemId === itemId &&
      event.fromOwnerId === 'player' &&
      event.toOwnerId === actorId,
  ).length;
}

// GLO-S5: the put and take lines route the item name through withArticle but
// hard-code `the` before the container name
// (src/core/commands/verbs/itemHandlers.ts putResultText and the
// take-from-container line). A block-capital container name is a proper name
// and prints verbatim (application-and-ui.md §5.3).
const PARTICLE_CABINET_NAME = 'PARTICLE CABINET';

describe('transport line display names (application-and-ui.md §5.3)', () => {
  it('TN-04: block-capital names take no article, other names keep the and dashed names stay verbatim', () => {
    const state = transportState({
      open: true,
      cabinetItems: [CLIVE_ID, BLOCK_ID],
    });
    const { game } = authoredGame({ bundle: transportBundle(), state });

    expect(messagesOf(game.submit('take clive'))).toContain(TAKE_CLIVE_LINE);
    expect(messagesOf(game.submit('take practice block'))).toContain(
      TAKE_BLOCK_LINE,
    );

    const legendState = transportState({
      open: true,
      heldItems: [LEGEND_ID],
    });
    const { game: legendGame } = authoredGame({
      bundle: transportBundle(),
      state: legendState,
    });
    const legendMessages = messagesOf(
      legendGame.submit('put legend in practice cabinet'),
    );
    expect(
      legendMessages.some((text) => text.includes('patch-bay legend')),
    ).toBe(true);
    expect(
      legendMessages.some((text) => text.includes('patch bay legend')),
    ).toBe(false);
  });

  it('TN-05: taking CLIVE from the open cabinet emits the exact line and one transfer to the player', () => {
    const state = transportState({ open: true, cabinetItems: [CLIVE_ID] });
    const { game } = authoredGame({ bundle: transportBundle(), state });

    const events = game.submit('take clive');

    expect(messagesOf(events)).toEqual([TAKE_CLIVE_LINE]);
    expect(
      events.filter(
        (event) =>
          event.type === 'item-moved' &&
          event.itemId === CLIVE_ID &&
          event.fromOwnerId === CABINET_ID &&
          event.toOwnerId === 'player',
      ),
    ).toHaveLength(1);
    expect(state.player.inventory).toEqual([CLIVE_ID]);
    expect(state.rooms[CABINET_ID]?.inventory).not.toContain(CLIVE_ID);
  });

  it('TN-06: put lines use the item rule and keep the fixed missing-name fallback', () => {
    const cliveState = transportState({
      open: true,
      heldItems: [CLIVE_ID],
    });
    const { game: cliveGame } = authoredGame({
      bundle: transportBundle(),
      state: cliveState,
    });
    expect(
      messagesOf(cliveGame.submit('put clive in practice cabinet')),
    ).toContain(PUT_CLIVE_LINE);

    const blockState = transportState({
      open: true,
      heldItems: [BLOCK_ID],
    });
    const { game: blockGame } = authoredGame({
      bundle: transportBundle(),
      state: blockState,
    });
    expect(
      messagesOf(blockGame.submit('put practice block in practice cabinet')),
    ).toContain(PUT_BLOCK_LINE);

    const legendState = transportState({
      open: true,
      heldItems: [LEGEND_ID],
    });
    const { game: legendGame } = authoredGame({
      bundle: transportBundle(),
      state: legendState,
    });
    expect(
      messagesOf(legendGame.submit('put legend in practice cabinet')),
    ).toContain(PUT_LEGEND_LINE);

    const fallbackState = transportState({
      open: true,
      heldItems: [CLIVE_ID],
    });
    const { game: fallbackGame } = authoredGame({
      bundle: transportBundle(),
      state: fallbackState,
    });
    expect(messagesOf(fallbackGame.submit('put clive in lamp'))).toContain(
      PUT_FALLBACK_LINE,
    );
  });

  it('GLO-S5: a block-capital container name prints verbatim on the put line', () => {
    // Replace by id over the full transport catalogue: every entry stays, so
    // `put practice block in practice cabinet` still resolves the cabinet
    // through its alias while its display name is the block-capital one.
    const base = transportBundle();
    const bundle = transportBundle({
      items: base.items.all.map((item) =>
        item.id === CABINET_ID
          ? { ...item, name: PARTICLE_CABINET_NAME }
          : item,
      ),
    });
    const state = transportState({ open: true, heldItems: [BLOCK_ID] });
    const { game } = authoredGame({ bundle, state });

    const messages = messagesOf(
      game.submit('put practice block in practice cabinet'),
    );

    expect(messages).toEqual([
      `You put the practice block in ${PARTICLE_CABINET_NAME}.`,
    ]);
    expect(messages.some((text) => text.includes('the PARTICLE'))).toBe(false);
    expect(state.rooms[CABINET_ID]?.inventory).toContain(BLOCK_ID);
    expect(state.player.inventory).not.toContain(BLOCK_ID);
  });

  it('GLO-S5: a block-capital container name prints verbatim on the take line', () => {
    const base = transportBundle();
    const bundle = transportBundle({
      items: base.items.all.map((item) =>
        item.id === CABINET_ID
          ? { ...item, name: PARTICLE_CABINET_NAME }
          : item,
      ),
    });
    const state = transportState({ open: true, cabinetItems: [BLOCK_ID] });
    const { game } = authoredGame({ bundle, state });

    const events = game.submit('take practice block');

    expect(messagesOf(events)).toEqual([
      `You take the practice block from ${PARTICLE_CABINET_NAME}.`,
    ]);
    expect(
      events.some(
        (event) =>
          event.type === 'item-moved' &&
          event.itemId === BLOCK_ID &&
          event.fromOwnerId === CABINET_ID &&
          event.toOwnerId === 'player',
      ),
    ).toBe(true);
    expect(state.player.inventory).toEqual([BLOCK_ID]);
  });

  it.each(HANDOVER_CASES)(
    'NPC-SHOW-GIVE-01-13/TN-07: $name prints the hand line once on give and the display line once on show',
    ({ actor, alias, line, showLine }) => {
      const bundle = transportBundle({ actors: [actor] });
      const giveState = transportState({
        heldItems: [CLIVE_ID],
        actorIds: [actor.id],
      });
      const { game } = authoredGame({ bundle, state: giveState });

      const giveEvents = game.submit(`give ${alias} clive`);
      expect(
        messagesOf(giveEvents).filter((text) => text === line),
      ).toHaveLength(1);
      expect(
        messagesOf(giveEvents).some((text) => text.includes(actor.id)),
      ).toBe(false);
      expect(movesTo(giveEvents, CLIVE_ID, actor.id)).toBe(1);
      expect(giveState.player.inventory).not.toContain(CLIVE_ID);
      expect(
        (giveState.npcs[actor.id]?.inventory ?? []).filter(
          (id) => id === CLIVE_ID,
        ),
      ).toHaveLength(1);

      const showState = transportState({
        heldItems: [CLIVE_ID],
        actorIds: [actor.id],
      });
      const { game: showGame } = authoredGame({ bundle, state: showState });
      const showEvents = showGame.submit(`show ${alias} clive`);
      expect(
        messagesOf(showEvents).filter((text) => text === showLine),
      ).toHaveLength(1);
      expect(
        messagesOf(showEvents).filter((text) => text === line),
      ).toHaveLength(0);
      expect(movedCount(showEvents, CLIVE_ID)).toBe(0);
      expect(showState.player.inventory).toContain(CLIVE_ID);
      expect(showState.npcs[actor.id]?.inventory ?? []).toEqual([]);
    },
  );
});
