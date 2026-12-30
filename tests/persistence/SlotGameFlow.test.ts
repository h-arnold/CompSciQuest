// C-01 to C-05 and E-01 to E-05 — arrival detection and slot meta seam at
// the Game façade. Canonical contracts: storage-schema.md §10, §11, §12 and
// application-and-ui.md §4, §4.1, §7.2. All collaborators are injected fakes;
// no real storage, clock, random source or DOM is used.
import { describe, expect, it } from 'vitest';
import type { SaveDto } from '../../src/application/SaveDto';
import {
  CURSOR_KEY,
  SAVE_KEY,
  slotKey,
} from '../../src/application/SaveManager';
import type { GameEvent } from '../../src/core/events/GameEvent';
import type { Session } from '../../src/core/lifecycle/Session';
import type { Position } from '../../src/types/domain';
import {
  LOCAL_AREA_ID,
  LOCAL_NORTH_ROOM_ID,
  LOCAL_WORLD_ID,
} from '../fixtures/localBundle';
import { envelopeText, makeStateDto } from '../fixtures/persistence';
import {
  ROTATED_SEED,
  changedKeys,
  makeSetup,
  makeState,
  messageTexts,
  movingDispatch,
  moveTo,
  viewSlots,
} from '../fixtures/slotGame';

describe('Area arrival autosave (storage-schema.md §11, §12)', () => {
  it('C-01: arrival detection uses the final post observer state, not the pre observer state', async () => {
    const calls: string[] = [];
    const state = makeState();
    const intermediate: Position = {
      worldId: 'world-stub',
      areaId: 'area-stub',
      roomId: 'room-stub-north',
    };
    const final: Position = {
      worldId: 'world-other',
      areaId: 'area-other',
      roomId: 'room-other-start',
    };
    const session: Session = {
      observe(events: readonly GameEvent[]): readonly GameEvent[] {
        calls.push('observe-session');
        moveTo(state, final);
        return events;
      },
      newGame(): void {
        calls.push('session-new-game');
      },
    };
    const setup = await makeSetup({
      calls,
      state,
      session,
      phases: { dispatch: movingDispatch(calls, () => intermediate) },
    });

    setup.game.submit('go north');

    expect(setup.recorder.slotWrites).toHaveLength(1);
    expect(setup.recorder.slotWrites[0]?.bank).toBe('auto');
    expect(setup.recorder.slotWrites[0]?.dto.player.position).toEqual(final);
    expect(setup.recorder.slotWrites[0]?.trace).toContain('observe-session');
  });

  it('C-02: a turn inside the same world and area writes no auto slot and leaves the cursor alone', async () => {
    const calls: string[] = [];
    const sameArea: Position = {
      worldId: 'world-stub',
      areaId: 'area-stub',
      roomId: 'room-stub-north',
    };
    const arrival: Position = {
      worldId: 'world-other',
      areaId: 'area-other',
      roomId: 'room-other-start',
    };
    let target: Position = sameArea;
    const setup = await makeSetup({
      calls,
      phases: { dispatch: movingDispatch(calls, () => target) },
    });

    setup.game.submit('go north');

    expect(setup.recorder.slotWrites).toHaveLength(0);
    expect(setup.storage.read(CURSOR_KEY)).toBeNull();
    expect(
      setup.storage.writes.filter((write) => write.key !== SAVE_KEY),
    ).toEqual([]);

    // A real arrival afterwards still writes once at the untouched cursor, so
    // the zero above is a decision rather than a missing mechanism.
    target = arrival;
    setup.game.submit('go north');

    expect(setup.recorder.slotWrites).toHaveLength(1);
    expect(setup.recorder.slotWrites[0]?.slot).toBe(1);
    expect(setup.storage.read(CURSOR_KEY)).toBe('2');
  });

  it('C-03: a different world with the same area name writes one auto slot at the cursor', async () => {
    const otherWorld: Position = {
      worldId: 'world-other',
      areaId: 'area-stub',
      roomId: 'room-other-start',
    };
    const setup = await makeSetup({
      storageEntries: { [CURSOR_KEY]: '4' },
      phases: { dispatch: movingDispatch([], () => otherWorld) },
    });

    setup.game.submit('go north');

    expect(setup.recorder.slotWrites).toHaveLength(1);
    expect(setup.recorder.slotWrites[0]?.bank).toBe('auto');
    expect(setup.recorder.slotWrites[0]?.slot).toBe(1);
    expect(
      setup.storage.writes.filter((write) => write.key === slotKey('auto', 4)),
    ).toHaveLength(1);
    expect(setup.storage.read(CURSOR_KEY)).toBe('5');
  });

  it('C-04: an area change writes one auto slot and the live save also autosaves', async () => {
    const otherArea: Position = {
      worldId: 'world-stub',
      areaId: 'area-other',
      roomId: 'room-stub-north',
    };
    const setup = await makeSetup({
      phases: { dispatch: movingDispatch([], () => otherArea) },
    });

    setup.game.submit('go north');

    expect(setup.recorder.slotWrites).toHaveLength(1);
    expect(
      setup.storage.writes.filter((write) => write.key === slotKey('auto', 1)),
    ).toHaveLength(1);
    expect(setup.storage.read(CURSOR_KEY)).toBe('2');
    expect(setup.recorder.saves).toHaveLength(1);
    expect(
      setup.storage.writes.filter((write) => write.key === SAVE_KEY),
    ).toHaveLength(1);
  });

  it('C-05: slot save and load stay available in an end state without advancing the turn', async () => {
    // A slot save writes the current state, so the load is checked against a
    // directly seeded slot. The save assertion uses its own setup.
    const seeded = makeStateDto({ turn: 2, status: 'won' });
    const loadSetup = await makeSetup({
      state: makeState({ turn: 7, status: 'won' }),
      storageEntries: { [slotKey('manual', 3)]: envelopeText(seeded) },
    });

    const loaded = loadSetup.game.submit('load 3');

    expect(messageTexts(loaded)).toEqual(['Game loaded from slot 3.']);
    expect(loadSetup.game.getViewData().turn).toBe(2);
    expect(loadSetup.game.getViewData().status).toBe('won');
    expect(loadSetup.recorder.saves).toHaveLength(0);
    expect(
      loadSetup.storage.writes.filter((write) => write.key === SAVE_KEY),
    ).toHaveLength(0);
    expect(loadSetup.calls).not.toContain('execute');

    const saveSetup = await makeSetup({
      state: makeState({ turn: 7, status: 'won' }),
    });

    const saved = saveSetup.game.submit('save 3');

    expect(messageTexts(saved)).toEqual(['Game saved to slot 3.']);
    expect(saveSetup.recorder.slotWrites).toHaveLength(1);
    expect(saveSetup.recorder.slotWrites[0]?.bank).toBe('manual');
    expect(saveSetup.recorder.slotWrites[0]?.slot).toBe(3);
    expect(saveSetup.game.getViewData().turn).toBe(7);
    expect(saveSetup.recorder.saves).toHaveLength(0);
    expect(
      saveSetup.storage.writes.filter((write) => write.key === SAVE_KEY),
    ).toHaveLength(0);
    expect(saveSetup.calls).not.toContain('execute');
  });
});

describe('Slot meta interception (application-and-ui.md §4.1)', () => {
  it('E-01: slot save is intercepted before core dispatch and writes only its slot key', async () => {
    const setup = await makeSetup();
    const before = setup.storage.snapshot();

    setup.game.submit('save 2');

    expect(setup.recorder.slotWrites).toHaveLength(1);
    expect(setup.recorder.slotWrites[0]?.bank).toBe('manual');
    expect(setup.recorder.slotWrites[0]?.slot).toBe(2);
    expect(setup.calls).not.toContain('resolve');
    expect(setup.calls).not.toContain('execute');
    expect(setup.recorder.saves).toHaveLength(0);
    expect(changedKeys(before, setup.storage)).toEqual([slotKey('manual', 2)]);
  });

  it('E-01: a slot write is exposed through ten fresh summaries in Game.getViewData()', async () => {
    const setup = await makeSetup();

    setup.game.submit('save 2');

    const slots = viewSlots(setup.game);
    expect(
      slots,
      'Game.getViewData() must supply ten slot summaries (application-and-ui.md §7.2)',
    ).toBeDefined();
    expect(slots).toHaveLength(10);
    expect(slots?.[0]).toMatchObject({ bank: 'manual', number: 1 });
    expect(slots?.[1]).toMatchObject({
      bank: 'manual',
      number: 2,
      status: 'valid',
    });
    expect(slots?.[9]).toMatchObject({ bank: 'auto', number: 5 });
  });

  it('E-02: slot load rebinds the state, refreshes views and writes no storage key', async () => {
    // The slot DTO is validated against the injected bundle, so its position
    // uses the world, area and room IDs declared by that bundle.
    const base = makeStateDto();
    const restored = makeStateDto({
      turn: 9,
      player: {
        ...base.player,
        position: {
          worldId: LOCAL_WORLD_ID,
          areaId: LOCAL_AREA_ID,
          roomId: LOCAL_NORTH_ROOM_ID,
        },
      },
    });
    const setup = await makeSetup({
      storageEntries: { [slotKey('manual', 4)]: envelopeText(restored) },
    });
    const before = setup.storage.snapshot();

    const batch = setup.game.submit('load 4');

    expect(setup.recorder.slotLoads).toHaveLength(1);
    expect(setup.recorder.slotLoads[0]?.bank).toBe('manual');
    expect(setup.recorder.slotLoads[0]?.slot).toBe(4);
    expect(setup.game.getViewData().turn).toBe(9);
    expect(setup.game.getViewData().position).toEqual(restored.player.position);
    expect(setup.storage.snapshot()).toEqual(before);
    expect(setup.storage.writes).toEqual([]);
    expect(setup.recorder.saves).toHaveLength(0);
    expect(
      batch.some(
        (event) => event.type === 'game-won' || event.type === 'game-over',
      ),
    ).toBe(false);
  });

  it('E-03: the live save key keeps its earlier contents after a valid or invalid slot load', async () => {
    const live = envelopeText(makeStateDto({ turn: 1 }));
    const valid = await makeSetup({
      storageEntries: {
        [SAVE_KEY]: live,
        [slotKey('manual', 1)]: envelopeText(makeStateDto({ turn: 8 })),
      },
    });

    valid.game.submit('load 1');

    expect(valid.storage.read(SAVE_KEY)).toBe(live);
    expect(valid.storage.writes).toEqual([]);

    const invalid = await makeSetup({
      storageEntries: { [SAVE_KEY]: live, [slotKey('manual', 1)]: '{' },
    });

    invalid.game.submit('load 1');

    expect(invalid.storage.read(SAVE_KEY)).toBe(live);
    expect(invalid.storage.writes).toEqual([]);
  });

  it('E-04: slot meta actions neither increment the turn nor run the turn autosave', async () => {
    // Slot 5 is seeded directly. Saving to slot 4 first leaves that seed
    // untouched, so the load restores the seeded turn rather than the live one.
    const setup = await makeSetup({
      storageEntries: {
        [slotKey('manual', 5)]: envelopeText(makeStateDto({ turn: 3 })),
      },
    });
    const before = setup.game.getViewData().turn;

    const saved = setup.game.submit('save 4');

    expect(messageTexts(saved)).toEqual(['Game saved to slot 4.']);
    expect(setup.game.getViewData().turn).toBe(before);
    expect(setup.recorder.saves).toHaveLength(0);
    expect(
      setup.storage.writes.filter((write) => write.key === SAVE_KEY),
    ).toHaveLength(0);

    const loaded = setup.game.submit('load 5');

    expect(messageTexts(loaded)).toEqual(['Game loaded from slot 5.']);
    expect(setup.game.getViewData().turn).toBe(3);
    expect(setup.recorder.saves).toHaveLength(0);
    expect(
      setup.storage.writes.filter((write) => write.key === SAVE_KEY),
    ).toHaveLength(0);
    expect(setup.calls).not.toContain('execute');
  });

  it('E-05: the current Random seed is written into the live state before the slot DTO is built', async () => {
    const setup = await makeSetup();
    setup.random.setSeed(ROTATED_SEED);

    setup.game.submit('save 1');

    expect(setup.recorder.slotWrites).toHaveLength(1);
    expect(setup.recorder.slotWrites[0]?.dto.rngSeed).toBe(ROTATED_SEED);
    expect(setup.state.rngSeed).toBe(ROTATED_SEED);
    const stored = JSON.parse(
      setup.storage.read(slotKey('manual', 1)) ?? '{}',
    ) as SaveDto;
    expect(stored.state?.rngSeed).toBe(ROTATED_SEED);
  });
});
