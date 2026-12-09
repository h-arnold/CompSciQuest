// Red-first tests for targeted-put runtime resolution (matrix rows TP-RES-01
// to TP-RES-23; targeted-puts plan §2.2-§2.4, application-and-ui.md §5.1/§5.2).
// Card rows are authored on synthetic target cards and driven through the real
// put resolution and the real put handler. Every collaborator is injected: no
// authored YAML, real storage, clock, Math.random, network or file system.
import { describe, expect, it } from 'vitest';
import { putInteraction } from '../../src/core/commands/InteractionRules';
import { PUT_INTERACTIONS } from '../../src/core/commands/interactionTables';
import { CARRYING_PUT_REFUSAL } from '../../src/core/commands/verbs/index';
import type { Effect } from '../../src/core/effects/Effect';
import {
  COLOUR_COURT_ID,
  ENTRANCE_HALL_ID,
  PLATE_FRAME_ID,
  SERVANTS_HALL_ID,
} from '../fixtures/rubbishChute';
import {
  applyEffects,
  contextFor,
  isMessage,
  putEffects,
} from '../fixtures/putSeam';
import { generatedScenery, withRoomScenery } from '../fixtures/scenery';
import {
  CARD_TEXT,
  OTHER_ITEM_ID,
  PUT_ITEM_ID,
  REWARD_TEXT,
  SPECIFIC_FLAG,
  SPECIFIC_TEXT,
  TARGET_ID,
  THIRD_ITEM_ID,
  WILDCARD_FLAG,
  WILDCARD_TEXT,
  flagEffect,
  messageEffect,
  otherItem,
  putItem,
  putRow,
  putScene,
  removeEffect,
  stateSnapshot,
  targetItem,
  thirdItem,
  transferEffect,
  type PutScene,
} from '../fixtures/targetedPuts';

// A table specific put row that survives the chute migration, plus its target
// (an item, not scenery) and its room.
const SELVEDGE_ROOM_ID = 'room-endless-selvedge';
const ROGUE_THREAD_ID = 'item-rogue-thread';
const COUNTERFOIL_DRAWER_ID = 'item-counterfoil-drawer';

function resolveOutcome(
  scene: PutScene,
  itemId: string = PUT_ITEM_ID,
  targetId: string = TARGET_ID,
) {
  const command = { kind: 'put', itemId, targetId } as const;
  return putInteraction(
    command,
    contextFor(scene.state, scene.bundle, command),
  );
}

function runPut(
  scene: PutScene,
  itemId: string = PUT_ITEM_ID,
  targetId: string = TARGET_ID,
): readonly Effect[] {
  return putEffects(scene.state, scene.bundle, itemId, targetId);
}

function messageTexts(effects: readonly Effect[]): readonly string[] {
  return effects.filter(isMessage).map((effect) => effect.text);
}

describe('targeted put resolution (TP-RES-01 to TP-RES-23)', () => {
  it('TP-RES-01: a card specific row beats a card wildcard row on the same target', () => {
    const target = targetItem([
      putRow({
        itemId: PUT_ITEM_ID,
        effects: [flagEffect(SPECIFIC_FLAG)],
        text: SPECIFIC_TEXT,
      }),
      putRow({ effects: [flagEffect(WILDCARD_FLAG)], text: WILDCARD_TEXT }),
    ]);

    const outcome = resolveOutcome(putScene({ target }));

    expect(outcome.matched).toBe(true);
    expect(outcome.effects).toContainEqual(flagEffect(SPECIFIC_FLAG));
    expect(outcome.effects).not.toContainEqual(flagEffect(WILDCARD_FLAG));
    expect(messageTexts(outcome.effects)).toEqual([SPECIFIC_TEXT]);
  });

  it('TP-RES-02: a table specific row beats a card wildcard row', () => {
    // The chute's cartridge row moved to the chute card (TP-MIG-02), so this
    // uses a table specific put row that still exists: the rogue thread in the
    // counterfoil drawer. The target is an item, not scenery.
    const tableRow = PUT_INTERACTIONS.find(
      (row) =>
        row.itemId === ROGUE_THREAD_ID &&
        row.targetId === COUNTERFOIL_DRAWER_ID,
    );
    expect(
      tableRow,
      'the rogue-thread put row must still exist in PUT_INTERACTIONS',
    ).toBeDefined();
    if (tableRow === undefined) throw new Error('unreachable after assertion');
    // Both rows must be room-scoped to the scene room to be candidates: the
    // card wildcard row is authored on the scene room, not putRow's default.
    const target = targetItem(
      [
        putRow({
          roomId: SELVEDGE_ROOM_ID,
          effects: [flagEffect(WILDCARD_FLAG)],
          text: WILDCARD_TEXT,
        }),
      ],
      { id: COUNTERFOIL_DRAWER_ID },
    );
    const scene = putScene({
      target,
      items: [putItem({ id: ROGUE_THREAD_ID })],
      inventory: [ROGUE_THREAD_ID],
      roomId: SELVEDGE_ROOM_ID,
      roomInventory: { [SELVEDGE_ROOM_ID]: [COUNTERFOIL_DRAWER_ID] },
    });

    const outcome = resolveOutcome(
      scene,
      ROGUE_THREAD_ID,
      COUNTERFOIL_DRAWER_ID,
    );

    // The table row's own flag and text, with no expanded removal: the exact
    // effects are derived from the row, never copied from it.
    const tableText = tableRow.text;
    if (tableText === undefined) {
      throw new Error('the rogue-thread row must carry literal text');
    }
    const expectedEffects: Effect[] = [
      ...tableRow.flags.map((flag) => flagEffect(flag)),
      ...(tableRow.effects ?? []),
      messageEffect(tableText),
    ];
    expect(outcome.matched).toBe(true);
    expect(outcome.isDestructive).toBe(false);
    expect(outcome.effects).toEqual(expectedEffects);
    expect(
      outcome.effects.filter((effect) => effect.kind === 'remove-item'),
    ).toEqual([]);
    expect(outcome.effects).not.toContainEqual(flagEffect(WILDCARD_FLAG));
    expect(messageTexts(outcome.effects)).not.toContain(WILDCARD_TEXT);
  });

  it('TP-RES-03: a card specific row beats a table specific row for the same item', () => {
    // The chute's table rows migrated to the card (TP-MIG-02), so the table
    // competitor is the surviving rogue-thread row in the counterfoil drawer.
    const tableRow = PUT_INTERACTIONS.find(
      (row) =>
        row.itemId === ROGUE_THREAD_ID &&
        row.targetId === COUNTERFOIL_DRAWER_ID,
    );
    expect(
      tableRow,
      'the rogue-thread put row must still exist in PUT_INTERACTIONS',
    ).toBeDefined();
    if (tableRow === undefined) throw new Error('unreachable after assertion');
    const tableFlag = tableRow.flags[0];
    if (tableFlag === undefined) {
      throw new Error('the rogue-thread row must carry a literal flag');
    }
    const tableText = tableRow.text;
    if (tableText === undefined) {
      throw new Error('the rogue-thread row must carry literal text');
    }
    const target = targetItem(
      [
        putRow({
          itemId: ROGUE_THREAD_ID,
          roomId: SELVEDGE_ROOM_ID,
          effects: [flagEffect(SPECIFIC_FLAG)],
          text: SPECIFIC_TEXT,
        }),
      ],
      { id: COUNTERFOIL_DRAWER_ID },
    );
    const scene = putScene({
      target,
      items: [putItem({ id: ROGUE_THREAD_ID })],
      inventory: [ROGUE_THREAD_ID],
      roomId: SELVEDGE_ROOM_ID,
      roomInventory: { [SELVEDGE_ROOM_ID]: [COUNTERFOIL_DRAWER_ID] },
    });

    const outcome = resolveOutcome(
      scene,
      ROGUE_THREAD_ID,
      COUNTERFOIL_DRAWER_ID,
    );

    expect(outcome.matched).toBe(true);
    expect(outcome.effects).toContainEqual(flagEffect(SPECIFIC_FLAG));
    expect(outcome.effects).not.toContainEqual(flagEffect(tableFlag));
    expect(messageTexts(outcome.effects)).toEqual([SPECIFIC_TEXT]);
    expect(messageTexts(outcome.effects)).not.toContain(tableText);
    expect(
      outcome.effects.filter((effect) => effect.kind === 'remove-item'),
    ).toEqual([]);
  });

  it('TP-RES-06: a wildcard row matches an arbitrary carried item no row names', () => {
    const target = targetItem([
      putRow({ effects: [flagEffect(WILDCARD_FLAG)], text: WILDCARD_TEXT }),
    ]);
    const scene = putScene({
      target,
      items: [otherItem()],
      inventory: [OTHER_ITEM_ID],
    });

    const outcome = resolveOutcome(scene, OTHER_ITEM_ID, TARGET_ID);

    expect(outcome.matched).toBe(true);
    expect(outcome.effects).toContainEqual(flagEffect(WILDCARD_FLAG));
    expect(messageTexts(outcome.effects)).toEqual([WILDCARD_TEXT]);
  });

  it('TP-RES-07: an unmatched put keeps the generic transfer and reply with no card effects', () => {
    // AUI §5.2: the transfer goes to the target item for a non-scenery target
    // and the named line needs an open container target.
    const scene = putScene({
      target: targetItem([]),
      flags: { [`container-open:${TARGET_ID}`]: true },
    });

    const effects = runPut(scene);

    expect(effects.filter((effect) => effect.kind === 'transfer-item')).toEqual(
      [transferEffect(PUT_ITEM_ID, 'player', TARGET_ID)],
    );
    expect(messageTexts(effects)).toEqual([
      'You put the put object in the offering bin.',
    ]);
    expect(
      effects.filter((effect) =>
        ['set-flag', 'change-lives', 'remove-item'].includes(effect.kind),
      ),
    ).toEqual([]);

    // AUI §5.2: a scenery target is the "room" branch of the same generic put.
    const sceneryScene = putScene({
      roomId: COLOUR_COURT_ID,
      roomInventory: { [SERVANTS_HALL_ID]: [], [COLOUR_COURT_ID]: [] },
    });
    const sceneryBundle = withRoomScenery(
      sceneryScene.bundle,
      COLOUR_COURT_ID,
      [generatedScenery(PLATE_FRAME_ID)],
    );
    const sceneryEffects = runPut(
      { ...sceneryScene, bundle: sceneryBundle },
      PUT_ITEM_ID,
      PLATE_FRAME_ID,
    );
    expect(
      sceneryEffects.filter((effect) => effect.kind === 'transfer-item'),
    ).toEqual([transferEffect(PUT_ITEM_ID, 'player', COLOUR_COURT_ID)]);
    expect(messageTexts(sceneryEffects)).toEqual(['You put it down.']);
  });

  it('TP-RES-08: a row for another room does not match and the default applies', () => {
    const target = targetItem([
      putRow({
        roomId: ENTRANCE_HALL_ID,
        itemId: PUT_ITEM_ID,
        effects: [flagEffect(SPECIFIC_FLAG)],
        text: SPECIFIC_TEXT,
      }),
    ]);
    const scene = putScene({ target });

    const outcome = resolveOutcome(scene);
    const effects = runPut(scene);

    expect(outcome.matched).toBe(false);
    expect(outcome.effects).toEqual([]);
    expect(effects).not.toContainEqual(flagEffect(SPECIFIC_FLAG));
    expect(messageTexts(effects)).not.toContain(SPECIFIC_TEXT);
    expect(messageTexts(effects)).toEqual(['You put it down.']);
  });

  it('TP-RES-09: row effects keep their declared order before the reply text', () => {
    const effectMessage = 'The row effect speaks first.';
    const target = targetItem([
      putRow({
        itemId: PUT_ITEM_ID,
        effects: [flagEffect(SPECIFIC_FLAG), messageEffect(effectMessage)],
        text: SPECIFIC_TEXT,
      }),
    ]);

    const outcome = resolveOutcome(putScene({ target }));

    expect(outcome.effects.map((effect) => effect.kind)).toEqual([
      'set-flag',
      'message',
      'message',
    ]);
    expect(outcome.effects[0]).toEqual(flagEffect(SPECIFIC_FLAG));
    expect(outcome.effects[1]).toEqual(messageEffect(effectMessage));
    expect(outcome.effects[2]).toEqual(messageEffect(SPECIFIC_TEXT));
    // A card row normalises with `flags: []`, so the only set-flag is the one
    // the row declares.
    expect(
      outcome.effects.filter((effect) => effect.kind === 'set-flag'),
    ).toHaveLength(1);
  });

  it('TP-RES-10: an explicit remove-item of the put item is not expanded twice', () => {
    const target = targetItem([
      putRow({
        itemId: PUT_ITEM_ID,
        destroysItem: true,
        effects: [removeEffect(PUT_ITEM_ID)],
        text: REWARD_TEXT,
      }),
    ]);
    const scene = putScene({ target });

    const outcome = resolveOutcome(scene);

    expect(outcome.isDestructive).toBe(true);
    expect(
      outcome.effects.filter((effect) => effect.kind === 'remove-item'),
    ).toEqual([removeEffect(PUT_ITEM_ID)]);
    const events = applyEffects(scene.state, scene.bundle, outcome.effects);
    expect(
      events.filter(
        (event) => event.type === 'item-moved' && event.itemId === PUT_ITEM_ID,
      ),
    ).toEqual([
      {
        type: 'item-moved',
        itemId: PUT_ITEM_ID,
        fromOwnerId: 'player',
        toOwnerId: 'world',
      },
    ]);
  });

  it('TP-RES-11: an explicit remove-item of another item keeps both removals', () => {
    const target = targetItem([
      putRow({
        itemId: PUT_ITEM_ID,
        destroysItem: true,
        effects: [removeEffect(THIRD_ITEM_ID)],
        text: REWARD_TEXT,
      }),
    ]);
    const scene = putScene({
      target,
      items: [putItem(), thirdItem()],
      inventory: [PUT_ITEM_ID, THIRD_ITEM_ID],
    });

    const outcome = resolveOutcome(scene);

    expect(
      outcome.effects.filter((effect) => effect.kind === 'remove-item'),
    ).toEqual([removeEffect(THIRD_ITEM_ID), removeEffect(PUT_ITEM_ID)]);
  });

  it('TP-RES-12: a wildcard destructive row removes the actual put item', () => {
    const target = targetItem([
      putRow({ itemId: OTHER_ITEM_ID, destroysItem: true, text: CARD_TEXT }),
      putRow({ destroysItem: true, text: WILDCARD_TEXT }),
    ]);
    const scene = putScene({
      target,
      items: [putItem(), otherItem()],
      inventory: [PUT_ITEM_ID],
    });

    const outcome = resolveOutcome(scene);

    expect(
      outcome.effects.filter((effect) => effect.kind === 'remove-item'),
    ).toEqual([removeEffect(PUT_ITEM_ID)]);
    expect(messageTexts(outcome.effects)).toEqual([WILDCARD_TEXT]);
  });

  it('TP-RES-13: a destructive row refuses a visible item the player is not carrying', () => {
    const target = targetItem([
      putRow({ itemId: PUT_ITEM_ID, destroysItem: true, text: REWARD_TEXT }),
    ]);
    const scene = putScene({
      target,
      inventory: [],
      roomInventory: { [SERVANTS_HALL_ID]: [TARGET_ID, PUT_ITEM_ID] },
    });

    const effects = runPut(scene);

    expect(effects).toEqual([{ kind: 'message', text: CARRYING_PUT_REFUSAL }]);
    expect(scene.state.rooms[SERVANTS_HALL_ID]?.inventory).toContain(
      PUT_ITEM_ID,
    );
    expect(scene.state.player.inventory).not.toContain(PUT_ITEM_ID);
  });

  it('TP-RES-14: a carried destructive row applies with no automatic transfer', () => {
    const target = targetItem([
      putRow({ itemId: PUT_ITEM_ID, destroysItem: true, text: REWARD_TEXT }),
    ]);
    const scene = putScene({ target });

    const effects = runPut(scene);

    expect(effects.filter((effect) => effect.kind === 'transfer-item')).toEqual(
      [],
    );
    expect(effects.map((effect) => effect.kind)).toEqual([
      'remove-item',
      'message',
    ]);
    expect(messageTexts(effects)).toEqual([REWARD_TEXT]);
  });

  it('TP-RES-15: a matched non-destructive row transfers the carried item to the room first', () => {
    const target = targetItem([
      putRow({
        itemId: PUT_ITEM_ID,
        effects: [flagEffect(SPECIFIC_FLAG)],
        text: SPECIFIC_TEXT,
      }),
    ]);
    const scene = putScene({ target });

    const effects = runPut(scene);

    expect(effects.map((effect) => effect.kind)).toEqual([
      'transfer-item',
      'set-flag',
      'message',
    ]);
    expect(effects[0]).toEqual(
      transferEffect(PUT_ITEM_ID, 'player', SERVANTS_HALL_ID),
    );
    expect(effects[1]).toEqual(flagEffect(SPECIFIC_FLAG));
    expect(messageTexts(effects)).toEqual([SPECIFIC_TEXT]);
  });

  it('TP-RES-16: a matched row on a visible room item transfers room to room with no carrying refusal', () => {
    const target = targetItem([
      putRow({
        itemId: PUT_ITEM_ID,
        effects: [flagEffect(SPECIFIC_FLAG)],
        text: SPECIFIC_TEXT,
      }),
    ]);
    const scene = putScene({
      target,
      inventory: [],
      roomInventory: { [SERVANTS_HALL_ID]: [TARGET_ID, PUT_ITEM_ID] },
    });

    const effects = runPut(scene);

    expect(effects.map((effect) => effect.kind)).toEqual([
      'transfer-item',
      'set-flag',
      'message',
    ]);
    expect(effects[0]).toEqual(
      transferEffect(PUT_ITEM_ID, SERVANTS_HALL_ID, SERVANTS_HALL_ID),
    );
    expect(messageTexts(effects)).not.toContain(CARRYING_PUT_REFUSAL);
  });

  it('TP-RES-22: an invisible target is refused with state unchanged', () => {
    const target = targetItem([
      putRow({
        itemId: PUT_ITEM_ID,
        effects: [flagEffect(SPECIFIC_FLAG)],
        text: SPECIFIC_TEXT,
      }),
    ]);
    const scene = putScene({
      target,
      roomInventory: {
        [SERVANTS_HALL_ID]: [],
        [ENTRANCE_HALL_ID]: [TARGET_ID],
      },
    });
    const before = stateSnapshot(scene.state);

    const effects = runPut(scene);

    expect(effects).toEqual([
      { kind: 'message', text: 'You cannot see that here.' },
    ]);
    expect(stateSnapshot(scene.state)).toBe(before);
  });

  it('TP-RES-23: an unreachable source is refused with state unchanged', () => {
    const scene = putScene({
      target: targetItem([]),
      inventory: [],
      roomInventory: {
        [SERVANTS_HALL_ID]: [TARGET_ID],
        [ENTRANCE_HALL_ID]: [PUT_ITEM_ID],
      },
    });
    const before = stateSnapshot(scene.state);

    const effects = runPut(scene);

    expect(effects).toEqual([
      { kind: 'message', text: 'You are not carrying that.' },
    ]);
    expect(stateSnapshot(scene.state)).toBe(before);
  });
});
