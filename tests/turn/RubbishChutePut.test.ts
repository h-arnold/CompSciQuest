// Red-first tests for the put seam extension (application-and-ui.md §5.1/§5.2;
// matrix rows RC-PUT-01 to RC-PUT-11, with RC-PUT-11 covered by RC-PUT-02/03):
// wildcard rows, row effects, the expanded `destroysItem` removal and the
// destructive-row refusals. The chute rows come from the fixture mirror of the
// migrated card (targeted-puts plan §4 Slice 4) and run through the real put
// handler; only the non-migrating shed-plate row still reads PUT_INTERACTIONS.
// No row is injected into the runtime and no production file is edited here.
// The real-card protection rows (RC-PUT-12..19) live in
// RubbishChuteProtection.test.ts. Every collaborator is injected: no authored
// YAML, storage, clock, Math.random or network is used.
import { describe, expect, it } from 'vitest';
import { PUT_INTERACTIONS } from '../../src/core/commands/interactionTables';
import { PROTECTED_ITEM_REFUSAL } from '../../src/core/commands/PuzzleItemProtection';
import { CARRYING_PUT_REFUSAL } from '../../src/core/commands/verbs/index';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { TargetedPut } from '../../src/content/ItemDefinition';
import { LOCAL_AREA_ID } from '../fixtures/localBundle';
import {
  applyEffects,
  interactionLine,
  isMessage,
  plainTextOf,
  putEffects,
} from '../fixtures/putSeam';
import { generatedScenery, withRoomScenery } from '../fixtures/scenery';
import {
  BELL_BOARD_ID,
  CARTRIDGE_ID,
  CHUTE_ID,
  COLOUR_COURT_ID,
  FLOOR_PLATE_ID,
  PEBBLE_ID,
  PLATE_FRAME_ID,
  RELIC_ID,
  SERVANTS_HALL_ID,
  SHED_PLATE_ID,
  bellBoardItem,
  cartridgeItem,
  chuteBundle,
  chuteItem,
  chuteState,
  floorPlateItem,
  pebbleItem,
  protectedRelicItem,
  relicPuzzle,
  shedPlateItem,
} from '../fixtures/rubbishChute';

// The chute's put rows live on the migrated card, mirrored by the fixture
// (targeted-puts plan §4 Slice 4); the shed-plate row is still table-owned.
type ChuteRow = Pick<
  TargetedPut,
  'itemId' | 'roomId' | 'text' | 'speaksTargetText' | 'speaksItemText'
>;

function chuteRows(): readonly ChuteRow[] {
  return (chuteItem().targetedPuts ?? []).filter(
    (row) => row.roomId === SERVANTS_HALL_ID,
  );
}

function wildcardChuteRow(): ChuteRow | undefined {
  const rows = chuteRows().filter((row) => row.itemId === undefined);
  expect(
    rows,
    'the chute card must hold exactly one wildcard put row',
  ).toHaveLength(1);
  return rows[0];
}

function cartridgeChuteRow(): ChuteRow | undefined {
  return chuteRows().find((row) => row.itemId === CARTRIDGE_ID);
}

function requireRow<T>(row: T | undefined, label: string): T {
  if (row === undefined) {
    throw new Error(`the ${label} row must be present`);
  }
  return row;
}

// The reply a row speaks: its literal text, else the card line of the item the
// row speaks for (`speaksTargetText` for a put target, `speaksItemText` for the
// put item), in the amended contract's preference order.
interface ReplyRow {
  readonly text?: string;
  readonly speaksTargetText?: boolean;
  readonly speaksItemText?: boolean;
}

function rowText(
  row: ReplyRow,
  command: { readonly itemId: string; readonly targetId: string },
  bundle: ContentBundle,
): string {
  if (row.text !== undefined) return row.text;
  let spokenId: string | undefined;
  if (row.speaksTargetText === true) {
    spokenId = command.targetId;
  } else if (row.speaksItemText === true) {
    spokenId = command.itemId;
  }
  const item =
    spokenId === undefined ? undefined : bundle.items.getById(spokenId);
  // CT-ITEM type flip: card fields become ConditionalText in S4; extract
  // plain-or-default so the expected line stays the plain string today.
  const line =
    plainTextOf(item?.interactionText?.success) ??
    plainTextOf(item?.useText?.success) ??
    plainTextOf(item?.description);
  if (line === undefined) {
    throw new Error('the matched put row must resolve a reply line');
  }
  return line;
}

describe('put seam extension (application-and-ui.md §5.1/§5.2)', () => {
  it('RC-PUT-01: the cartridge reward row emits change-lives, remove-item and the cartridge card line in order', () => {
    const cartridge = cartridgeItem();
    const state = chuteState({ inventory: [CARTRIDGE_ID] });
    const bundle = chuteBundle({ items: [chuteItem(), cartridge] });
    requireRow(cartridgeChuteRow(), 'cartridge reward');

    const effects = putEffects(state, bundle, CARTRIDGE_ID, CHUTE_ID);

    expect(effects.map((effect) => effect.kind)).toEqual([
      'change-lives',
      'remove-item',
      'message',
    ]);
    expect(effects.filter((effect) => effect.kind === 'set-flag')).toEqual([]);
    expect(effects.filter((effect) => effect.kind === 'transfer-item')).toEqual(
      [],
    );
    expect(
      effects.find((effect) => effect.kind === 'change-lives'),
    ).toMatchObject({ delta: 1 });
    const messages = effects.filter(isMessage);
    expect(messages).toEqual([
      { kind: 'message', text: interactionLine(cartridge) },
    ]);
    // The card's interactionText wins over its useText and its description.
    expect(messages.map((message) => message.text)).not.toContain(
      plainTextOf(cartridge.useText?.success),
    );
    expect(messages.map((message) => message.text)).not.toContain(
      plainTextOf(cartridge.description),
    );
  });

  it('RC-PUT-02: the wildcard chute row destroys the carried item and emits no room transfer', () => {
    const state = chuteState({ inventory: [PEBBLE_ID] });
    const bundle = chuteBundle({ items: [chuteItem(), pebbleItem()] });

    const effects = putEffects(state, bundle, PEBBLE_ID, CHUTE_ID);

    expect(effects.map((effect) => effect.kind)).toEqual([
      'remove-item',
      'message',
    ]);
    expect(effects).toContainEqual({ kind: 'remove-item', itemId: PEBBLE_ID });
    const events = applyEffects(state, bundle, effects);
    expect(state.player.inventory).not.toContain(PEBBLE_ID);
    expect(
      events.filter(
        (event) =>
          event.type === 'item-moved' && event.toOwnerId === SERVANTS_HALL_ID,
      ),
    ).toEqual([]);
  });

  it('RC-PUT-03: the wildcard chute row speaks exactly one destruction line from the chute card', () => {
    const chute = chuteItem();
    const state = chuteState({ inventory: [PEBBLE_ID] });
    const bundle = chuteBundle({ items: [chute, pebbleItem()] });
    requireRow(wildcardChuteRow(), 'wildcard');

    const effects = putEffects(state, bundle, PEBBLE_ID, CHUTE_ID);

    const messages = effects.filter(isMessage);
    expect(messages).toEqual([
      { kind: 'message', text: interactionLine(chute) },
    ]);
    // speaksTargetText reads the target card, never its description.
    expect(messages.map((message) => message.text)).not.toContain(
      chute.description,
    );
    expect(messages.some((message) => message.text.startsWith('You put'))).toBe(
      false,
    );
  });

  it('RC-PUT-04: the cartridge-specific card row wins over the card wildcard row', () => {
    const cartridge = cartridgeItem();
    const chute = chuteItem();
    const state = chuteState({ inventory: [CARTRIDGE_ID] });
    const bundle = chuteBundle({ items: [chute, cartridge] });
    requireRow(cartridgeChuteRow(), 'cartridge reward');
    requireRow(wildcardChuteRow(), 'wildcard');

    const effects = putEffects(state, bundle, CARTRIDGE_ID, CHUTE_ID);

    const messages = effects.filter(isMessage);
    expect(messages).toEqual([
      { kind: 'message', text: interactionLine(cartridge) },
    ]);
    // The cartridge card speaks, not the chute card and not a description.
    expect(messages.map((message) => message.text)).not.toContain(
      interactionLine(chute),
    );
    expect(messages.map((message) => message.text)).not.toContain(
      cartridge.description,
    );
    expect(
      effects.filter((effect) => effect.kind === 'remove-item'),
    ).toHaveLength(1);
    expect(
      effects.find((effect) => effect.kind === 'change-lives'),
    ).toMatchObject({ delta: 1 });
  });

  it('RC-PUT-05: the cartridge reward applies change-lives before the removal and raises lives by one', () => {
    const state = chuteState({ inventory: [CARTRIDGE_ID], lives: 2 });
    const bundle = chuteBundle({ items: [chuteItem(), cartridgeItem()] });

    const effects = putEffects(state, bundle, CARTRIDGE_ID, CHUTE_ID);
    const events = applyEffects(state, bundle, effects);

    expect(state.player.lives).toBe(3);
    expect(events).toContainEqual({ type: 'lives-changed', lives: 3 });
    expect(events.filter((event) => event.type === 'item-moved')).toEqual([
      {
        type: 'item-moved',
        itemId: CARTRIDGE_ID,
        fromOwnerId: 'player',
        toOwnerId: 'world',
      },
    ]);
  });

  it('RC-PUT-06: a reward from the area starting lives has no upper clamp', () => {
    const bundle = chuteBundle({ items: [chuteItem(), cartridgeItem()] });
    const startingLives = bundle.areas.getById(LOCAL_AREA_ID)?.lives;
    expect(
      startingLives,
      'the fixture area must declare its starting lives',
    ).toBeTypeOf('number');
    const state = chuteState({
      inventory: [CARTRIDGE_ID],
      lives: startingLives ?? 0,
    });

    const effects = putEffects(state, bundle, CARTRIDGE_ID, CHUTE_ID);
    const events = applyEffects(state, bundle, effects);

    const rewardedLives = (startingLives ?? 0) + 1;
    expect(state.player.lives).toBe(rewardedLives);
    expect(events).toContainEqual({
      type: 'lives-changed',
      lives: rewardedLives,
    });
  });

  it('RC-PUT-07: a destructive put refuses an item required by an unsolved puzzle', () => {
    const state = chuteState({ inventory: [RELIC_ID] });
    const bundle = chuteBundle({
      items: [chuteItem(), protectedRelicItem()],
      puzzles: [relicPuzzle()],
    });
    requireRow(wildcardChuteRow(), 'wildcard');

    const effects = putEffects(state, bundle, RELIC_ID, CHUTE_ID);

    expect(effects).toEqual([
      { kind: 'message', text: PROTECTED_ITEM_REFUSAL },
    ]);
    expect(state.player.inventory).toContain(RELIC_ID);
  });

  it('RC-PUT-08: a destructive put refuses a visible item the player is not carrying', () => {
    const state = chuteState({
      roomInventory: { [SERVANTS_HALL_ID]: [CHUTE_ID, FLOOR_PLATE_ID] },
    });
    const bundle = chuteBundle({ items: [chuteItem(), floorPlateItem()] });
    requireRow(wildcardChuteRow(), 'wildcard');

    const effects = putEffects(state, bundle, FLOOR_PLATE_ID, CHUTE_ID);

    expect(effects).toEqual([{ kind: 'message', text: CARRYING_PUT_REFUSAL }]);
    expect(state.rooms[SERVANTS_HALL_ID]?.inventory).toContain(FLOOR_PLATE_ID);
  });

  it('RC-PUT-09: a plain fixture target keeps the generic transfer and one generic reply', () => {
    const state = chuteState({
      inventory: [PEBBLE_ID],
      roomInventory: { [SERVANTS_HALL_ID]: [CHUTE_ID, BELL_BOARD_ID] },
    });
    const bundle = chuteBundle({
      items: [chuteItem(), pebbleItem(), bellBoardItem()],
    });

    const effects = putEffects(state, bundle, PEBBLE_ID, BELL_BOARD_ID);

    expect(effects).toContainEqual({
      kind: 'transfer-item',
      itemId: PEBBLE_ID,
      fromOwnerId: 'player',
      toOwnerId: BELL_BOARD_ID,
    });
    expect(effects.filter(isMessage).map((message) => message.text)).toEqual([
      'You put it down.',
    ]);
    expect(
      effects.filter(
        (effect) =>
          effect.kind === 'remove-item' || effect.kind === 'change-lives',
      ),
    ).toEqual([]);
  });

  it('RC-PUT-10: the existing shed-plate row still transfers to the room, sets its flag and speaks its text', () => {
    const state = chuteState({
      roomId: COLOUR_COURT_ID,
      inventory: [SHED_PLATE_ID],
      roomInventory: { [COLOUR_COURT_ID]: [] },
    });
    const bundle = withRoomScenery(
      chuteBundle({ items: [chuteItem(), shedPlateItem()] }),
      COLOUR_COURT_ID,
      [generatedScenery(PLATE_FRAME_ID)],
    );

    const effects = putEffects(state, bundle, SHED_PLATE_ID, PLATE_FRAME_ID);

    expect(effects).toContainEqual({
      kind: 'transfer-item',
      itemId: SHED_PLATE_ID,
      fromOwnerId: 'player',
      toOwnerId: COLOUR_COURT_ID,
    });
    expect(effects).toContainEqual({
      kind: 'set-flag',
      flag: 'shed-plate-returned',
      value: true,
    });
    const row = requireRow(
      PUT_INTERACTIONS.find(
        (entry) =>
          entry.itemId === SHED_PLATE_ID && entry.targetId === PLATE_FRAME_ID,
      ),
      'shed plate',
    );
    expect(effects.filter(isMessage).map((message) => message.text)).toEqual([
      rowText(row, { itemId: SHED_PLATE_ID, targetId: PLATE_FRAME_ID }, bundle),
    ]);
    applyEffects(state, bundle, effects);
    expect(state.rooms[COLOUR_COURT_ID]?.inventory).toContain(SHED_PLATE_ID);
    expect(state.flags['shed-plate-returned']).toBe(true);
  });
});
