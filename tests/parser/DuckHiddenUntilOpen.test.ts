// Red tests for hidden fixture contents (areas.md §3 container dependency;
// application-and-ui.md §5.1/§5.2; narrative-principles.md §9). The visibility
// seam and verb handlers are exercised with in-memory state and catalogues.
import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import type { Command } from '../../src/core/commands/Command';
import {
  applyEffects,
  BLOCK_ITEM_ID,
  DUCK_ITEM_ID,
  DUCK_NAME,
  effectMessages,
  eventMessages,
  fixtureBundle,
  FIXTURE_ITEM_ID,
  fixtureState,
  KEY_ITEM_ID,
  loadItemVisibility,
  openedFlag,
  ownersOf,
  runHandler,
  unlockedFlag,
} from '../fixtures/ducks';

const DUCK_DESCRIPTION =
  'A tiny yellow resin duckling with a name inked underneath.';
const FIXTURE_DESCRIPTION = 'A small practice cabinet with a stubborn lock.';

function snapshot(state: ReturnType<typeof fixtureState>): string {
  return JSON.stringify({
    inventory: state.player.inventory,
    rooms: state.rooms,
    flags: state.flags,
    npcs: state.npcs,
  });
}

describe('hidden fixture contents (application-and-ui.md §5.1)', () => {
  it('DUCK-16: fixture contents are absent from visibleInRoom() while closed', async () => {
    const visibility = await loadItemVisibility();
    const state = fixtureState();

    const visible = visibility.visibleInRoom(state, fixtureBundle());

    expect(
      visible.has(DUCK_ITEM_ID),
      'a closed fixture must not reveal its contents to name resolution',
    ).toBe(false);
    expect(visible.has(FIXTURE_ITEM_ID)).toBe(true);
  });

  it('DUCK-17: opening the fixture makes its contents visible in the room', async () => {
    const visibility = await loadItemVisibility();
    const state = fixtureState({ [openedFlag(FIXTURE_ITEM_ID)]: true });

    const visible = visibility.visibleInRoom(state, fixtureBundle());

    expect(
      visible.has(DUCK_ITEM_ID),
      'container-open:true must reveal the fixture contents',
    ).toBe(true);
  });

  it('DUCK-18: hiding changes visibility, not the recorded owner', async () => {
    const visibility = await loadItemVisibility();
    const state = fixtureState();

    expect(visibility.ownerOf(state, DUCK_ITEM_ID)).toBe(FIXTURE_ITEM_ID);
    expect(
      state.rooms[FIXTURE_ITEM_ID]?.inventory ?? [],
      'hiding changes visibility only, never the recorded owner list',
    ).toContain(DUCK_ITEM_ID);
  });

  it('DUCK-19: room entry and look before opening never name the hidden item', () => {
    const state = fixtureState();
    const messages = effectMessages(
      runHandler({ kind: 'look' }, state, fixtureBundle()),
    );

    expect(messages.join('\n')).toContain('Stub Starting Room');
    expect(
      messages.join('\n'),
      'the hidden item must not be named or described before the reveal',
    ).not.toContain(DUCK_NAME);
    expect(messages.join('\n')).not.toContain(DUCK_DESCRIPTION);
  });

  it('DUCK-20: take of a hidden item refuses politely and leaves state unchanged', () => {
    const state = fixtureState();
    const before = snapshot(state);
    const effects = runHandler(
      { kind: 'take', itemId: DUCK_ITEM_ID },
      state,
      fixtureBundle(),
    );

    expect(
      effects.some(
        (effect) => effect.kind === 'message' && effect.text.length > 0,
      ),
      'a friendly in-voice message must be emitted',
    ).toBe(true);
    expect(
      effects.some(
        (effect) =>
          effect.kind === 'transfer-item' &&
          effect.itemId === DUCK_ITEM_ID &&
          effect.toOwnerId === 'player',
      ),
      'a hidden item must not transfer to the player',
    ).toBe(false);
    expect(snapshot(state), 'no state may change on the refusal').toBe(before);
    expect(
      state.flags,
      'no collection record may be invented',
    ).not.toHaveProperty(`collected:${DUCK_ITEM_ID}`);
  });

  it('DUCK-21: a hidden alias does not resolve to the hidden item', () => {
    const state = fixtureState();
    const command: Command = resolveGameCommand(
      'take clive',
      state,
      fixtureBundle(),
    );

    expect(
      command.kind === 'take' && command.itemId === DUCK_ITEM_ID,
      'the alias of a hidden item must not resolve while the fixture is closed',
    ).toBe(false);
    const before = snapshot(state);
    const events = applyEffects(
      state,
      runHandler(command, state, fixtureBundle()),
      fixtureBundle(),
    );
    expect(
      events.some(
        (event) => event.type === 'item-moved' && event.itemId === DUCK_ITEM_ID,
      ),
    ).toBe(false);
    expect(eventMessages(events).length).toBeGreaterThan(0);
    expect(snapshot(state)).toBe(before);
  });

  it('DUCK-22: use and put of a hidden item are refused with state unchanged', () => {
    const bundle = fixtureBundle();
    const useState = fixtureState();
    const useBefore = snapshot(useState);
    const useEffects = runHandler(
      { kind: 'use', itemId: DUCK_ITEM_ID },
      useState,
      bundle,
    );
    expect(
      useEffects.some(
        (effect) =>
          effect.kind === 'transfer-item' && effect.itemId === DUCK_ITEM_ID,
      ),
    ).toBe(false);
    expect(snapshot(useState)).toBe(useBefore);

    const putState = fixtureState();
    const putBefore = snapshot(putState);
    const putEffects = runHandler(
      { kind: 'put', itemId: DUCK_ITEM_ID, targetId: FIXTURE_ITEM_ID },
      putState,
      bundle,
    );
    expect(
      putEffects.some(
        (effect) =>
          effect.kind === 'transfer-item' && effect.itemId === DUCK_ITEM_ID,
      ),
      'a hidden item is not a visible source for put',
    ).toBe(false);
    expect(snapshot(putState)).toBe(putBefore);
    expect(
      [...effectMessages(useEffects), ...effectMessages(putEffects)].length,
    ).toBeGreaterThan(0);
  });

  it('DUCK-23: examining a closed fixture reveals only its own description', () => {
    const state = fixtureState();
    const messages = effectMessages(
      runHandler(
        { kind: 'examine', targetId: FIXTURE_ITEM_ID },
        state,
        fixtureBundle(),
      ),
    );

    expect(messages.join('\n')).toContain(FIXTURE_DESCRIPTION);
    expect(messages.join('\n')).not.toContain(DUCK_NAME);
    expect(messages.join('\n')).not.toContain(DUCK_DESCRIPTION);
  });

  it('DUCK-24: unlocking the fixture sets only the unlocked flag and reveals nothing', () => {
    const state = fixtureState({}, [KEY_ITEM_ID]);
    const before = snapshot(state);
    const effects = runHandler(
      {
        kind: 'unlock',
        itemId: KEY_ITEM_ID,
        targetId: FIXTURE_ITEM_ID,
      },
      state,
      fixtureBundle(),
    );
    const events = applyEffects(state, effects, fixtureBundle());

    expect(state.flags[unlockedFlag(FIXTURE_ITEM_ID)]).toBe(true);
    expect(
      state.flags[openedFlag(FIXTURE_ITEM_ID)],
      'unlocking must not open the cabinet',
    ).toBeUndefined();
    expect(eventMessages(events).join('\n')).not.toContain('Inside:');
    expect(before).not.toBe(snapshot(state));
  });

  it('DUCK-25: opening a locked fixture refuses politely with no state change', () => {
    const state = fixtureState();
    const before = snapshot(state);
    const effects = runHandler(
      { kind: 'open', targetId: FIXTURE_ITEM_ID },
      state,
      fixtureBundle(),
    );

    expect(
      effectMessages(effects).includes('It is locked.'),
      'the locked fixture must use the canonical in-voice refusal',
    ).toBe(true);
    expect(snapshot(state)).toBe(before);
    const events = applyEffects(state, effects, fixtureBundle());
    const text = eventMessages(events).join('\n');
    expect(text).not.toContain('Inside:');
  });

  it('DUCK-26: open sets container-open and close clears it without a contents line', () => {
    const bundle = fixtureBundle();
    const state = fixtureState({ [unlockedFlag(FIXTURE_ITEM_ID)]: true });

    const openEffects = runHandler(
      { kind: 'open', targetId: FIXTURE_ITEM_ID },
      state,
      bundle,
    );
    applyEffects(state, openEffects, bundle);
    expect(state.flags[openedFlag(FIXTURE_ITEM_ID)]).toBe(true);

    const closeEffects = runHandler(
      { kind: 'close', targetId: FIXTURE_ITEM_ID },
      state,
      bundle,
    );
    expect(effectMessages(closeEffects)).toEqual(['You close it.']);
    applyEffects(state, closeEffects, bundle);
    expect(state.flags[openedFlag(FIXTURE_ITEM_ID)]).toBe(false);
  });

  it('DUCK-27: the unlock/open/put/close/reopen/take-out cycle still works', () => {
    const bundle = fixtureBundle();
    const state = fixtureState({}, [KEY_ITEM_ID, BLOCK_ITEM_ID]);
    const step = (command: Command): void => {
      applyEffects(state, runHandler(command, state, bundle), bundle);
    };

    step({
      kind: 'unlock',
      itemId: KEY_ITEM_ID,
      targetId: FIXTURE_ITEM_ID,
    });
    expect(state.flags[unlockedFlag(FIXTURE_ITEM_ID)]).toBe(true);
    step({ kind: 'open', targetId: FIXTURE_ITEM_ID });
    expect(state.flags[openedFlag(FIXTURE_ITEM_ID)]).toBe(true);

    step({ kind: 'put', itemId: BLOCK_ITEM_ID, targetId: FIXTURE_ITEM_ID });
    expect(
      ownersOf(state, BLOCK_ITEM_ID),
      'the placed block belongs to the cabinet, not the room',
    ).toEqual([FIXTURE_ITEM_ID]);

    step({ kind: 'close', targetId: FIXTURE_ITEM_ID });
    expect(state.flags[openedFlag(FIXTURE_ITEM_ID)]).toBe(false);
    step({ kind: 'open', targetId: FIXTURE_ITEM_ID });
    step({ kind: 'take', itemId: BLOCK_ITEM_ID });
    expect(
      ownersOf(state, BLOCK_ITEM_ID),
      'the block must come back out; the fixture must not soft-lock',
    ).toEqual(['player']);
  });
});
