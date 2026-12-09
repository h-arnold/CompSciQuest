// UL-33..UL-41: held-item visibility, put/take seams, scenery and parser
// fixture migration under the unified `open:` / `unlocked:` namespace
// (unified-locking §2.1/§3/§6; application-and-ui.md §5.1). Every collaborator
// is in-memory through the shared unified-locking fixture.
import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import { itemVisibility } from '../../src/core/commands/ItemVisibility';
import { visibleContainerName } from '../../src/core/commands/verbs/shared';
import type { Command } from '../../src/core/commands/Command';
import { makeTurnContext } from '../fixtures/parser';
import {
  CHEST,
  CHILD,
  KEY,
  bundleWith,
  flagEffects,
  item,
  messagesOf,
  portable,
  run,
  snapshot,
  stateWith,
} from '../fixtures/unifiedLocking';
import { FakeRandom, loadEffectApplier } from '../fixtures/persistence';
import { revealLine } from '../fixtures/ducks';
import { CHEST_ID, DOOR_ID, makeParserBundle } from '../fixtures/parser';

const DOOR = 'item-door-reveal';

describe('fixture reveal and visibility (UL-35..UL-38, UL-40, UL-41)', () => {
  it('UL-35: a container reveals held names in bold, an empty container and a close stay plain', async () => {
    const cabinet = item(CHEST, 'Cabinet', { fixture: 'container' });
    const held = item(CHILD, 'Wooden goose', {
      portable: true,
      initialRoom: CHEST,
    });
    const bundle = bundleWith([cabinet, held]);
    const state = stateWith({
      flags: { [`unlocked:${CHEST}`]: true },
      roomInventory: [CHEST],
      rooms: { [CHEST]: [CHILD] },
    });

    expect(
      messagesOf(await run({ kind: 'open', targetId: CHEST }, state, bundle)),
    ).toEqual([revealLine(['Wooden goose'])]);

    // Two held items in a known stored order: the reveal is comma-joined and
    // keeps the inventory order, not bundle or alphabetical order.
    const lantern = item('item-child-second-test', 'Brass lantern', {
      portable: true,
      initialRoom: CHEST,
    });
    const twoItemBundle = bundleWith([cabinet, held, lantern]);
    const twoItemState = stateWith({
      flags: { [`unlocked:${CHEST}`]: true },
      roomInventory: [CHEST],
      rooms: { [CHEST]: [CHILD, lantern.id] },
    });
    expect(
      messagesOf(
        await run(
          { kind: 'open', targetId: CHEST },
          twoItemState,
          twoItemBundle,
        ),
      ),
    ).toEqual([revealLine(['Wooden goose', 'Brass lantern'])]);

    const empty = stateWith({
      flags: { [`unlocked:${CHEST}`]: true },
      roomInventory: [CHEST],
    });
    const emptyBundle = bundleWith([cabinet]);
    expect(
      messagesOf(
        await run({ kind: 'open', targetId: CHEST }, empty, emptyBundle),
      ),
    ).toEqual(['You open it.']);

    const openState = stateWith({
      flags: {
        [`unlocked:${CHEST}`]: true,
        [`open:${CHEST}`]: true,
      },
      roomInventory: [CHEST],
    });
    const openBundle = bundleWith([cabinet, held]);
    expect(
      messagesOf(
        await run({ kind: 'close', targetId: CHEST }, openState, openBundle),
      ),
    ).toEqual(['You close it.']);
  });

  it('UL-36: a door with contents speaks the plain open line but its contents follow open:', async () => {
    const door = item(DOOR, 'Door', { fixture: 'door' });
    const held = item(CHILD, 'Hidden plaque', {
      portable: true,
      initialRoom: DOOR,
    });
    const bundle = bundleWith([door, held]);
    const state = stateWith({
      flags: { [`unlocked:${DOOR}`]: true },
      roomInventory: [DOOR],
      rooms: { [DOOR]: [CHILD] },
    });

    const effects = await run({ kind: 'open', targetId: DOOR }, state, bundle);
    expect(messagesOf(effects)).toEqual(['You open it.']);
    expect(flagEffects(effects)).toEqual([
      { flag: `open:${DOOR}`, value: true },
    ]);

    expect(
      itemVisibility
        .visibleInRoom(
          stateWith({
            flags: { [`open:${DOOR}`]: true },
            roomInventory: [DOOR],
            rooms: { [DOOR]: [CHILD] },
          }),
          bundle,
        )
        .has(CHILD),
      'a door fixture reveals its contents through the unified open flag',
    ).toBe(true);
    expect(
      itemVisibility.visibleInRoom(state, bundle).has(CHILD),
      'a closed door keeps its contents hidden',
    ).toBe(false);
  });

  it('UL-37: a contents-holding item with no fixture is openable, speaks the plain line and follows open:', async () => {
    const shelf = item(CHEST, 'Shelf', { portable: false });
    const held = item(CHILD, 'Tiny box', {
      portable: true,
      initialRoom: CHEST,
    });
    const bundle = bundleWith([shelf, held]);
    const state = stateWith({
      flags: { [`unlocked:${CHEST}`]: true },
      roomInventory: [CHEST],
      rooms: { [CHEST]: [CHILD] },
    });

    const effects = await run({ kind: 'open', targetId: CHEST }, state, bundle);
    expect(messagesOf(effects)).toEqual(['You open it.']);
    expect(flagEffects(effects)).toEqual([
      { flag: `open:${CHEST}`, value: true },
    ]);

    const opened = stateWith({
      flags: { [`open:${CHEST}`]: true },
      roomInventory: [CHEST],
      rooms: { [CHEST]: [CHILD] },
    });
    expect(itemVisibility.visibleInRoom(opened, bundle).has(CHILD)).toBe(true);
    expect(itemVisibility.visibleInRoom(state, bundle).has(CHILD)).toBe(false);
  });

  it('UL-38: open and unlock on scenery write no lock/open flag and transfer nothing', async () => {
    const sceneryId = 'scenery-arrival-register';
    const bundle = bundleWith([portable(KEY, 'Key')]);
    const state = stateWith({
      room: 'room-arrival',
      inventory: [KEY],
    });
    const before = snapshot(state);

    for (const command of [
      { kind: 'open', targetId: sceneryId },
      { kind: 'unlock', itemId: KEY, targetId: sceneryId },
    ] as const) {
      const effects = await run(command, state, bundle);
      expect(messagesOf(effects).length, `${command.kind} answers`).toBe(1);
      expect(flagEffects(effects)).toEqual([]);
      expect(effects.some((effect) => effect.kind === 'transfer-item')).toBe(
        false,
      );
      expect(snapshot(state)).toBe(before);
    }
  });

  it('UL-40: put and take-from-container read the unified open flag, not container-open:', async () => {
    const chest = item(CHEST, 'Chest', { fixture: 'container' });
    const bundle = bundleWith([chest]);
    const opened = stateWith({
      flags: { [`open:${CHEST}`]: true },
      roomInventory: [CHEST],
    });
    const legacy = stateWith({
      flags: { [`container-open:${CHEST}`]: true },
      roomInventory: [CHEST],
    });

    expect(
      visibleContainerName(makeTurnContext({ state: opened, bundle }), CHEST),
      'the unified open flag names the container',
    ).toBe('Chest');
    expect(
      visibleContainerName(makeTurnContext({ state: legacy, bundle }), CHEST),
      'the retired prefix carries no container state',
    ).toBeUndefined();
  });

  it('UL-41: the parser DOOR_ID and CHEST_ID fixtures declare explicit fixtures', () => {
    const bundle = makeParserBundle();
    expect(
      bundle.items.getById(DOOR_ID)?.['fixture'],
      'DOOR_ID must not rely on the removed name heuristic',
    ).toBe('door');
    expect(
      bundle.items.getById(CHEST_ID)?.['fixture'],
      'CHEST_ID must not rely on the removed name heuristic',
    ).toBe('container');
  });
});

describe('visibility, put and parsing (UL-33, UL-34, UL-39)', () => {
  it('UL-33: held-item visibility reads open:<fixtureId> for naming and take', async () => {
    const cabinet = item(CHEST, 'Cabinet', { fixture: 'container' });
    const held = item(CHILD, 'CLIVE', {
      portable: true,
      aliases: ['clive'],
      initialRoom: CHEST,
    });
    const bundle = bundleWith([cabinet, held]);
    const closed = stateWith({
      roomInventory: [CHEST],
      rooms: { [CHEST]: [CHILD] },
    });

    expect(itemVisibility.visibleInRoom(closed, bundle).has(CHILD)).toBe(false);
    const resolved = resolveGameCommand('take clive', closed, bundle);
    expect(
      resolved.kind === 'take' && resolved.itemId === CHILD,
      'a hidden item must not resolve by name',
    ).toBe(false);
    const refused = await run({ kind: 'take', itemId: CHILD }, closed, bundle);
    expect(refused.some((effect) => effect.kind === 'transfer-item')).toBe(
      false,
    );

    const opened = stateWith({
      flags: { [`open:${CHEST}`]: true },
      roomInventory: [CHEST],
      rooms: { [CHEST]: [CHILD] },
    });
    expect(
      itemVisibility.visibleInRoom(opened, bundle).has(CHILD),
      'the unified open flag reveals authored contents',
    ).toBe(true);
    expect(resolveGameCommand('take clive', opened, bundle)).toEqual({
      kind: 'take',
      itemId: CHILD,
    });
  });

  it('UL-34: put into a closed fixture transfers ownership without opening it, and the item stays retrievable', async () => {
    const chest = item(CHEST, 'Chest', { fixture: 'container' });
    const key = portable(KEY, 'Brass key');
    const bundle = bundleWith([chest, key]);
    const state = stateWith({
      inventory: [KEY],
      roomInventory: [CHEST],
    });

    const putEffects = await run(
      { kind: 'put', itemId: KEY, targetId: CHEST },
      state,
      bundle,
    );
    expect(putEffects).toContainEqual({
      kind: 'transfer-item',
      itemId: KEY,
      fromOwnerId: 'player',
      toOwnerId: CHEST,
    });
    expect(flagEffects(putEffects), 'put must not open the fixture').toEqual(
      [],
    );

    const applier = await loadEffectApplier(state, {
      random: new FakeRandom([0]),
    });
    for (const effect of putEffects) applier.apply(effect);
    expect(itemVisibility.ownerOf(state, KEY)).toBe(CHEST);
    expect(
      itemVisibility.visibleInRoom(state, bundle).has(KEY),
      'an item placed in play stays nameable while the fixture is closed',
    ).toBe(true);
    const takeEffects = await run({ kind: 'take', itemId: KEY }, state, bundle);
    expect(takeEffects).toContainEqual({
      kind: 'transfer-item',
      itemId: KEY,
      fromOwnerId: CHEST,
      toOwnerId: 'player',
    });
  });

  it('UL-39: both unlock word orders resolve and the bare-unlock nudge changes nothing', async () => {
    const chest = item(CHEST, 'Chest', { fixture: 'container' });
    const key = portable(KEY, 'Brass key');
    const bundle = bundleWith([chest, key]);
    const state = stateWith({
      inventory: [KEY],
      roomInventory: [CHEST],
    });
    const expected: Command = {
      kind: 'unlock',
      itemId: KEY,
      targetId: CHEST,
    };

    expect(
      resolveGameCommand(`unlock brass key with chest`, state, bundle),
    ).toEqual(expected);
    expect(resolveGameCommand(`unlock brass key chest`, state, bundle)).toEqual(
      expected,
    );

    const before = snapshot(state);
    const bare = resolveGameCommand('unlock chest', state, bundle);
    expect(bare.kind).toBe('unknown');
    const nudgeEffects = await run(bare, state, bundle);
    expect(messagesOf(nudgeEffects)).toHaveLength(1);
    expect(flagEffects(nudgeEffects)).toEqual([]);
    expect(snapshot(state)).toBe(before);
  });
});
