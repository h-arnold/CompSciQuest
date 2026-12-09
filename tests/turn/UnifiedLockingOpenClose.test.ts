// UL-11, UL-14..UL-20, UL-28, UL-31, UL-32: the runtime open/close state under
// the unified `open:<id>` / `unlocked:<id>` namespace (unified-locking
// §2.1/§2.2/§3/§6; application-and-ui.md §5.1). Every collaborator is
// in-memory through the shared unified-locking fixture.
import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import { collectionTally } from '../../src/core/collection/CollectionTally';
import { markedItem } from '../fixtures/ducks';
import {
  CHEST,
  DOOR,
  KEY,
  PLAIN,
  SHELF,
  CHILD,
  bundleWith,
  flagEffects,
  item,
  messagesOf,
  portable,
  run,
  snapshot,
  stateWith,
} from '../fixtures/unifiedLocking';

describe('unified open/close state (UL-14..UL-20)', () => {
  it('UL-14: open sets open:<itemId> and writes no door-open or container-open key', async () => {
    const door = item(DOOR, 'Door', { fixture: 'door' });
    const state = stateWith({
      flags: { [`unlocked:${DOOR}`]: true },
      roomInventory: [DOOR],
    });

    const effects = await run(
      { kind: 'open', targetId: DOOR },
      state,
      bundleWith([door]),
    );

    expect(flagEffects(effects)).toEqual([
      { flag: `open:${DOOR}`, value: true },
    ]);
    expect(
      flagEffects(effects).some(
        (entry) =>
          entry.flag.startsWith('door-open:') ||
          entry.flag.startsWith('container-open:'),
      ),
    ).toBe(false);
  });

  it('UL-15: close (alias shut) writes false on the same open:<itemId> key', async () => {
    const chest = item(CHEST, 'Chest', { fixture: 'container' });
    const state = stateWith({
      flags: { [`unlocked:${CHEST}`]: true, [`open:${CHEST}`]: true },
      roomInventory: [CHEST],
    });

    const effects = await run(
      { kind: 'close', targetId: CHEST },
      state,
      bundleWith([chest]),
    );

    expect(flagEffects(effects)).toEqual([
      { flag: `open:${CHEST}`, value: false },
    ]);
    expect(
      resolveGameCommand('shut chest', state, bundleWith([chest])),
    ).toEqual({ kind: 'close', targetId: CHEST });
  });

  it('UL-16: open on a locked fixture refuses with the locked line and changes nothing', async () => {
    const door = item(DOOR, 'Door', { fixture: 'door' });
    const state = stateWith({ roomInventory: [DOOR] });
    const before = snapshot(state);

    const effects = await run(
      { kind: 'open', targetId: DOOR },
      state,
      bundleWith([door]),
    );

    expect(messagesOf(effects)).toEqual(['It is locked.']);
    expect(flagEffects(effects)).toEqual([]);
    expect(snapshot(state)).toBe(before);
  });

  it('UL-17: open on an already-open fixture returns the already-open line and rewrites no flag', async () => {
    const door = item(DOOR, 'Door', { fixture: 'door' });
    const state = stateWith({
      flags: { [`unlocked:${DOOR}`]: true, [`open:${DOOR}`]: true },
      roomInventory: [DOOR],
    });

    const effects = await run(
      { kind: 'open', targetId: DOOR },
      state,
      bundleWith([door]),
    );

    expect(messagesOf(effects)).toEqual(['It is already open.']);
    expect(flagEffects(effects)).toEqual([]);
  });

  it('UL-18: close on an already-closed fixture returns the already-closed line and rewrites no flag', async () => {
    const chest = item(CHEST, 'Chest', { fixture: 'container' });
    const state = stateWith({
      flags: { [`unlocked:${CHEST}`]: true, [`open:${CHEST}`]: false },
      roomInventory: [CHEST],
    });

    const effects = await run(
      { kind: 'close', targetId: CHEST },
      state,
      bundleWith([chest]),
    );

    expect(messagesOf(effects)).toEqual(['It is already closed.']);
    expect(flagEffects(effects)).toEqual([]);
  });

  it('UL-19: open or close on a non-openable target answers its description and changes no flag', async () => {
    const sign = item(PLAIN, 'Sign', { description: 'A painted sign.' });
    const state = stateWith({ roomInventory: [PLAIN] });
    const before = snapshot(state);
    const bundle = bundleWith([sign]);

    for (const command of [
      { kind: 'open', targetId: PLAIN },
      { kind: 'close', targetId: PLAIN },
    ] as const) {
      const effects = await run(command, state, bundle);
      expect(messagesOf(effects)).toEqual(['A painted sign.']);
      expect(flagEffects(effects)).toEqual([]);
      expect(snapshot(state)).toBe(before);
    }
  });

  it('UL-20: isOpenable is true for a declared fixture or held contents and false otherwise', async () => {
    const holder = item(SHELF, 'Shelf', {
      portable: false,
      description: 'A shelf.',
    });
    const child = item(CHILD, 'Child', {
      portable: true,
      initialRoom: SHELF,
    });
    const namedDoor = item(DOOR, 'Door', { portable: false });
    const bundle = bundleWith([holder, child, namedDoor]);
    const state = stateWith({
      flags: { [`unlocked:${SHELF}`]: true },
      roomInventory: [SHELF, DOOR],
      rooms: { [SHELF]: [CHILD] },
    });

    const openableEffects = await run(
      { kind: 'open', targetId: SHELF },
      state,
      bundle,
    );
    expect(
      flagEffects(openableEffects),
      'a contents-holding item is openable and reads the unified unlock flag',
    ).toEqual([{ flag: `open:${SHELF}`, value: true }]);

    const doorEffects = await run(
      { kind: 'open', targetId: DOOR },
      state,
      bundle,
    );
    expect(
      messagesOf(doorEffects),
      'a door-named item with no fixture and no contents is not openable',
    ).toEqual(['Door stands here.']);
  });
});

describe('unified lock semantics (UL-11, UL-28, UL-31, UL-32)', () => {
  it('UL-11: lockable: false wins over locked: true, and unlock answers already-unlocked with no write', async () => {
    const chest = item(CHEST, 'Chest', {
      fixture: 'container',
      lockable: false,
      locked: true,
    });
    const bundle = bundleWith([chest, portable(KEY, 'Brass key')]);
    const state = stateWith({
      inventory: [KEY],
      roomInventory: [CHEST],
    });

    const openEffects = await run(
      { kind: 'open', targetId: CHEST },
      state,
      bundle,
    );
    expect(
      flagEffects(openEffects),
      'lockable: false lets open succeed despite locked: true',
    ).toEqual([{ flag: `open:${CHEST}`, value: true }]);

    const unlockEffects = await run(
      { kind: 'unlock', itemId: KEY, targetId: CHEST },
      state,
      bundle,
    );
    expect(messagesOf(unlockEffects)).toEqual(['It is already unlocked.']);
    expect(
      flagEffects(unlockEffects),
      'a non-lockable fixture writes nothing',
    ).toEqual([]);
  });

  it('UL-28: lockable: false lets open succeed with no prior unlock', async () => {
    const chest = item(CHEST, 'Chest', {
      fixture: 'container',
      lockable: false,
    });
    const state = stateWith({ roomInventory: [CHEST] });

    const effects = await run(
      { kind: 'open', targetId: CHEST },
      state,
      bundleWith([chest]),
    );

    expect(flagEffects(effects)).toEqual([
      { flag: `open:${CHEST}`, value: true },
    ]);
    expect(messagesOf(effects)).toEqual(['You open it.']);
  });

  it('UL-31: flag keys depend only on the item ID, never on a door-containing name or alias', async () => {
    const doorNamedContainer = item(DOOR, 'Brass door', {
      fixture: 'container',
    });
    const containerNamedDoor = item(CHEST, 'Oak chest', {
      fixture: 'door',
      aliases: ['oak door'],
    });
    const bundle = bundleWith([doorNamedContainer, containerNamedDoor]);
    const state = stateWith({
      flags: {
        [`unlocked:${DOOR}`]: true,
        [`unlocked:${CHEST}`]: true,
      },
      roomInventory: [DOOR, CHEST],
    });

    for (const id of [DOOR, CHEST]) {
      const effects = await run({ kind: 'open', targetId: id }, state, bundle);
      expect(flagEffects(effects)).toEqual([
        { flag: `open:${id}`, value: true },
      ]);
    }
  });

  it('UL-32: item-used and collected keep their existing names and meaning', async () => {
    // The duck tally flag is unchanged by the lock rename.
    const duck = markedItem();
    expect(collectionTally.collectedFlag(duck.id)).toBe(`collected:${duck.id}`);

    // The `on-item-used` trigger still keys on an item ID, not a lock flag;
    // its matching behaviour is pinned once in H-TRIG-07
    // (tests/hazards/HazardSystem.test.ts).

    // Neither an open nor an unlock writes either legacy family.
    const chest = item(CHEST, 'Chest', { fixture: 'container' });
    const state = stateWith({
      flags: { [`unlocked:${CHEST}`]: true },
      inventory: [KEY],
      roomInventory: [CHEST],
    });
    const bundle = bundleWith([chest, portable(KEY, 'Key')]);
    const effects = [
      ...(await run({ kind: 'open', targetId: CHEST }, state, bundle)),
      ...(await run(
        { kind: 'unlock', itemId: KEY, targetId: DOOR },
        state,
        bundle,
      )),
    ];
    expect(
      flagEffects(effects).some(
        (entry) =>
          entry.flag.startsWith('item-used:') ||
          entry.flag.startsWith('collected:'),
      ),
    ).toBe(false);
  });
});
