// Red tests for the permanent duck collection record (areas.md §3;
// shared-rules.md §5; storage-schema.md §3.1/§3.3; architecture.md §6.3).
// Every acquisition path uses injected fakes; no real storage, clock,
// randomness or card file is touched.
import { describe, expect, it } from 'vitest';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { Effect } from '../../src/core/effects/Effect';
import type { GameEvent } from '../../src/core/events/GameEvent';
import type { GameState } from '../../src/core/GameState';
import { isWon } from '../../src/core/lifecycle/Session';
import {
  catalogueOf,
  envelopeText,
  FIXED_ISO,
  loadSaveManager,
  makeBundle,
  makeRuntimeState,
  makeStateDto,
  MemoryStorage,
  SAVE_KEY,
} from '../fixtures/persistence';
import {
  applyEffects,
  collectedFlag,
  duckBundle,
  DUCK_ITEM_ID,
  eventMessages,
  fixtureBundle,
  FIXTURE_ITEM_ID,
  fixtureState,
  makeDuckGame,
  markedItem,
  NPC_ID,
  openedFlag,
  runHandler,
  START_ROOM_ID,
  unlockedFlag,
} from '../fixtures/ducks';
import { scopedAliases } from '../fixtures/aliases';

function flagEvents(
  events: readonly GameEvent[],
  itemId: string,
): readonly GameEvent[] {
  return events.filter(
    (event) =>
      event.type === 'flag-changed' &&
      event.flag === collectedFlag(itemId) &&
      event.value === true,
  );
}

function collectedCount(flags: Readonly<Record<string, boolean>>): number {
  return Object.entries(flags).filter(
    ([key, value]) => key.startsWith('collected:') && value,
  ).length;
}

function savedFlags(harness: Awaited<ReturnType<typeof makeDuckGame>>) {
  return harness.savedStates.at(-1)?.flags ?? {};
}

function collectionBundle(): ContentBundle {
  return {
    ...fixtureBundle(),
    actors: catalogueOf([
      { id: NPC_ID, aliases: scopedAliases('helper'), initialStateId: 'idle' },
    ]),
  };
}

function collectionState(): GameState {
  const base = makeStateDto();
  return makeRuntimeState(
    makeStateDto({
      player: { ...base.player, inventory: [] },
      rooms: {
        [START_ROOM_ID]: { inventory: [FIXTURE_ITEM_ID] },
        [FIXTURE_ITEM_ID]: { inventory: [DUCK_ITEM_ID] },
      },
      npcs: {
        [NPC_ID]: {
          stateId: 'idle',
          knownTopics: [],
          inventory: [],
          topicUses: {},
        },
      },
      flags: {},
      progress: [],
      quizAttempts: {},
    }),
  );
}

describe('duck collection record (areas.md §3; shared-rules.md §5)', () => {
  it('DUCK-34: taking a marked item from a room writes the permanent record', async () => {
    const harness = await makeDuckGame(duckBundle([markedItem()]));

    const events = harness.submit('take clive');

    expect(
      savedFlags(harness)[collectedFlag(DUCK_ITEM_ID)],
      'first acquisition from a room must persist a collection flag',
    ).toBe(true);
    expect(
      flagEvents(events, DUCK_ITEM_ID),
      'the collection write must be observable as flag-changed',
    ).toHaveLength(1);
  });

  it('DUCK-35: taking a marked item from an opened fixture writes the record', async () => {
    const harness = await makeDuckGame(
      fixtureBundle(),
      fixtureState({
        [unlockedFlag(FIXTURE_ITEM_ID)]: true,
        [openedFlag(FIXTURE_ITEM_ID)]: true,
      }),
    );

    const events = harness.submit('take clive');

    expect(savedFlags(harness)[collectedFlag(DUCK_ITEM_ID)]).toBe(true);
    expect(flagEvents(events, DUCK_ITEM_ID)).toHaveLength(1);
  });

  it('DUCK-36: a grant-item effect records the item without a take command', () => {
    const state = collectionState();
    const bundle = collectionBundle();

    const events = applyEffects(
      state,
      [{ kind: 'grant-item', itemId: DUCK_ITEM_ID }],
      bundle,
    );

    expect(state.flags[collectedFlag(DUCK_ITEM_ID)]).toBe(true);
    expect(flagEvents(events, DUCK_ITEM_ID)).toHaveLength(1);
  });

  it('DUCK-37: a transfer-item to the player records the item on first acquisition', () => {
    const state = collectionState();
    const bundle = collectionBundle();

    const events = applyEffects(
      state,
      [
        {
          kind: 'transfer-item',
          itemId: DUCK_ITEM_ID,
          fromOwnerId: FIXTURE_ITEM_ID,
          toOwnerId: 'player',
        },
      ],
      bundle,
    );

    expect(state.flags[collectedFlag(DUCK_ITEM_ID)]).toBe(true);
    expect(flagEvents(events, DUCK_ITEM_ID)).toHaveLength(1);
  });

  it('DUCK-38: the persisted key is collected:<itemId> and the DTO shape is unchanged', async () => {
    const harness = await makeDuckGame(duckBundle([markedItem()]));
    harness.submit('take clive');
    const saved = harness.savedStates.at(-1);

    expect(collectedFlag(DUCK_ITEM_ID)).toBe('collected:item-duck-test');
    expect(SAVE_KEY).toBe('compsciquest:save:v1');
    expect(
      saved?.flags,
      'the record must use the existing flags entry',
    ).toHaveProperty(collectedFlag(DUCK_ITEM_ID), true);
    const savedKeys = new Set(Object.keys(saved ?? {}));
    const dtoKeys = new Set(Object.keys(makeStateDto()));
    expect(
      savedKeys,
      'adding a collection record must not change the DTO shape',
    ).toEqual(dtoKeys);
  });

  it('DUCK-39: drop and re-take never increase the tally twice', async () => {
    const harness = await makeDuckGame(duckBundle([markedItem()]));
    harness.submit('take clive');
    harness.submit('drop clive');
    harness.submit('take clive');

    expect(
      collectedCount(savedFlags(harness)),
      'a re-acquisition must not create a second count',
    ).toBe(1);
  });

  it('DUCK-40: dropping, giving away, putting away and leaving behind keep the record', () => {
    const state = collectionState();
    const bundle = collectionBundle();
    const effects: readonly Effect[] = [
      { kind: 'grant-item', itemId: DUCK_ITEM_ID },
      {
        kind: 'transfer-item',
        itemId: DUCK_ITEM_ID,
        fromOwnerId: 'player',
        toOwnerId: NPC_ID,
      },
      {
        kind: 'transfer-item',
        itemId: DUCK_ITEM_ID,
        fromOwnerId: NPC_ID,
        toOwnerId: FIXTURE_ITEM_ID,
      },
      { kind: 'remove-item', itemId: DUCK_ITEM_ID },
    ];
    applyEffects(state, effects, bundle);

    expect(state.flags[collectedFlag(DUCK_ITEM_ID)]).toBe(true);
    expect(collectedCount(state.flags)).toBe(1);
  });

  it('DUCK-41: closing and reopening the fixture cannot double-count the item', async () => {
    const harness = await makeDuckGame(
      fixtureBundle(),
      fixtureState({
        [unlockedFlag(FIXTURE_ITEM_ID)]: true,
        [openedFlag(FIXTURE_ITEM_ID)]: true,
      }),
    );
    harness.submit('take clive');
    harness.submit('close cabinet');
    harness.submit('open cabinet');
    harness.submit('take clive');

    expect(
      collectedCount(savedFlags(harness)),
      'the reveal may recur but the collection record must not change',
    ).toBe(1);
  });

  it('DUCK-42: collection emits no score-changed event and no score increase', async () => {
    const harness = await makeDuckGame(duckBundle([markedItem()]));
    const before = harness.game.getViewData().score;
    const events = harness.submit('take clive');

    expect(
      events.some((event) => event.type === 'score-changed'),
      'a duck is flavour only, never a score source (architecture.md §6.3)',
    ).toBe(false);
    expect(harness.game.getViewData().score).toBe(before);
  });

  it('DUCK-43: collection emits no topic-completed event and no progress completion', async () => {
    const harness = await makeDuckGame(duckBundle([markedItem()]));
    const events = harness.submit('take clive');

    expect(
      events.some((event) => event.type === 'topic-completed'),
      'collection must not complete a spec topic (application-and-ui.md §11)',
    ).toBe(false);
    expect(
      harness.savedStates.at(-1)?.player.inventory ?? [],
      'the acquisition must still happen, without completing a topic',
    ).toContain(DUCK_ITEM_ID);
    expect(
      harness.savedStates.at(-1)?.progress[0]?.completedTopics ?? [],
    ).toEqual([]);
  });

  it('DUCK-44: collection emits no lives-changed event and no change-lives effect', () => {
    const state = collectionState();
    const bundle = collectionBundle();
    const effects = runHandler(
      { kind: 'take', itemId: DUCK_ITEM_ID },
      state,
      bundle,
    );
    const events = applyEffects(state, effects, bundle);

    expect(
      effects.some((effect) => effect.kind === 'change-lives'),
      'no life effect may be attached to acquisition',
    ).toBe(false);
    expect(
      events.some((event) => event.type === 'lives-changed'),
      'no lives-changed event may result from collection',
    ).toBe(false);
    expect(state.player.lives).toBe(3);
  });

  it('DUCK-45: no gate, route or exit precondition is driven by the record', () => {
    const state = collectionState();
    const bundle = collectionBundle();
    const effects = runHandler(
      { kind: 'take', itemId: DUCK_ITEM_ID },
      state,
      bundle,
    );

    expect(
      effects.some((effect) => effect.kind === 'move-player'),
      'collection must not move the player or open a route',
    ).toBe(false);
    const changed = effects.filter(
      (effect) =>
        effect.kind === 'set-flag' &&
        effect.flag !== collectedFlag(DUCK_ITEM_ID),
    );
    expect(changed, 'no gameplay flag may be set by collection').toEqual([]);
  });

  it('DUCK-46: hints, hint counters and quizzes are untouched by collection', async () => {
    const harness = await makeDuckGame(duckBundle([markedItem()]));
    const events = harness.submit('take clive');

    expect(
      events.some((event) =>
        ['hint-shown', 'quiz-started', 'question-asked'].includes(event.type),
      ),
      'no hint or quiz target may depend on a duck',
    ).toBe(false);
    expect(harness.savedStates.at(-1)?.counters).toEqual({});
  });

  it('DUCK-47: no hazard effect or life-loss trigger results from collection', async () => {
    const harness = await makeDuckGame(duckBundle([markedItem()]));
    const events = harness.submit('take clive');

    expect(
      events.some((event) =>
        ['hazard-triggered', 'lives-changed'].includes(event.type),
      ),
      'collection must not fire a hazard (architecture.md §6.5)',
    ).toBe(false);
    expect(harness.savedStates.at(-1)?.schedule).toEqual([]);
  });

  it('DUCK-48: acquisition and re-take do not win or end the game', async () => {
    // A covered topic with no completion row keeps the win condition false;
    // an empty topic catalogue would win vacuously and mask the real contract.
    const bundle = { ...makeBundle(), items: catalogueOf([markedItem()]) };
    const harness = await makeDuckGame(bundle);

    const first = harness.submit('take clive');
    const second = harness.submit('drop clive');
    const third = harness.submit('take clive');
    const events = [...first, ...second, ...third];

    expect(
      events.some((event) => ['game-won', 'game-over'].includes(event.type)),
      'the win-check owner is unchanged by a collectible',
    ).toBe(false);
    expect(harness.game.getViewData().status).toBe('playing');
  });

  it('DUCK-49: a collection record alone never satisfies the win condition', () => {
    const state = collectionState();
    (state.flags as Record<string, boolean>)[collectedFlag(DUCK_ITEM_ID)] =
      true;
    // A covered topic with no completion entry proves the record alone cannot
    // satisfy the win condition; an empty topic list would pass vacuously.
    const bundle = {
      ...makeBundle(),
      items: catalogueOf([markedItem()]),
    };

    expect(
      isWon(state, bundle),
      'covered topics and quizzes alone decide the win (application-and-ui.md §11)',
    ).toBe(false);
  });

  it('DUCK-50: save then load keeps the record and rebuilds the tally', async () => {
    const bundle = duckBundle([markedItem()]);
    const saveManager = await loadSaveManager({
      storage: new MemoryStorage(),
      clock: { now: () => FIXED_ISO },
      bundle,
    });
    const base = makeStateDto();
    const dto = makeStateDto({
      player: { ...base.player, inventory: [DUCK_ITEM_ID] },
      rooms: { [START_ROOM_ID]: { inventory: [] } },
      flags: { [collectedFlag(DUCK_ITEM_ID)]: true },
      quizAttempts: {},
      progress: [],
    });
    const result = saveManager.validate(envelopeText(dto));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const restored = saveManager.restore(result.dto);
    expect(restored.flags[collectedFlag(DUCK_ITEM_ID)]).toBe(true);

    const game = await makeDuckGame(bundle, restored);
    expect(game.game.getViewData()).toHaveProperty('ducksCollected', 1);
  });

  it('DUCK-51: an older save with no collection flag loads with a zero tally', async () => {
    const bundle = duckBundle([markedItem()]);
    const saveManager = await loadSaveManager({
      storage: new MemoryStorage(),
      clock: { now: () => FIXED_ISO },
      bundle,
    });
    const base = makeStateDto();
    const dto = makeStateDto({
      player: { ...base.player, inventory: [] },
      rooms: { [START_ROOM_ID]: { inventory: [] } },
      flags: {},
      quizAttempts: {},
      progress: [],
    });
    const result = saveManager.validate(envelopeText(dto));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const restored = saveManager.restore(result.dto);

    expect(restored.flags).not.toHaveProperty(collectedFlag(DUCK_ITEM_ID));
    const game = await makeDuckGame(bundle, restored);
    const view = game.game.getViewData();
    expect(view).toHaveProperty('ducksCollected', 0);
    expect(view).toHaveProperty('ducksTotal', 1);
  });

  it('DUCK-34 (inventory seam): acquisition leaves the item in the player inventory', async () => {
    const harness = await makeDuckGame(duckBundle([markedItem()]));
    harness.submit('take clive');

    expect(
      harness.savedStates.at(-1)?.player.inventory,
      'the collection record must accompany, not replace, the transfer',
    ).toContain(DUCK_ITEM_ID);
    expect(
      eventMessages(harness.submit('inventory')).length,
      'the inventory command must stay usable after collection',
    ).toBeGreaterThan(0);
  });
});
