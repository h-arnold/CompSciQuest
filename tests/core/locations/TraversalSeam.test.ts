// Red tests for the generated-location-options traversal seam (slice S1).
// Covers C-GLO-01..07, E-GLO-10 (state derived via canTraverse).
// Plan: docs/feature-plans/generated-location-options.md
import { describe, expect, it } from 'vitest';
import { createRuleEngine } from '../../../src/core/rules/RuleEngine';
import { createConditionEvaluator } from '../../../src/core/rules/ConditionEvaluator';
import type { ConditionEvaluator } from '../../../src/core/rules/ConditionEvaluator';
import type { Command } from '../../../src/core/commands/Command';
import type { Exit } from '../../../src/core/Exit';
import type { GameState } from '../../../src/core/GameState';
import type { World } from '../../../src/core/World';
import {
  FakeRandom,
  makeBundle,
  makeRuntimeState,
  makeStateDto,
  catalogueOf,
} from '../../fixtures/persistence';

const CREATE_WORLD_SPECIFIER = '../../../src/core/World';
const CREATE_WORLD_REASON =
  'feature plan "Generated location options" §Runtime contracts — createWorld() implements World with getRoom() and canTraverse()';

type CreateWorld = (dependencies: {
  readonly bundle: ReturnType<typeof makeBundle>;
  readonly evaluator: ConditionEvaluator;
  readonly random: FakeRandom;
}) => World;

async function loadCreateWorld(): Promise<CreateWorld> {
  let imported: Record<string, unknown>;
  try {
    imported = await import(/* @vite-ignore */ CREATE_WORLD_SPECIFIER);
  } catch (error) {
    throw new Error(
      `Missing module ${CREATE_WORLD_SPECIFIER} — ${CREATE_WORLD_REASON}`,
      { cause: error },
    );
  }
  const function_ = imported['createWorld'];
  expect(
    function_,
    `createWorld must be exported from ${CREATE_WORLD_SPECIFIER} (${CREATE_WORLD_REASON})`,
  ).toBeTypeOf('function');
  return function_ as CreateWorld;
}

const ROOM_ID = 'room-a';
const TARGET_ID = 'room-b';

function makeState(flags: Record<string, boolean> = {}): GameState {
  return makeRuntimeState(
    makeStateDto({
      player: {
        position: {
          worldId: 'world-stub',
          areaId: 'area-stub',
          roomId: ROOM_ID,
        },
        inventory: [],
        lives: 3,
      },
      rooms: { [ROOM_ID]: { inventory: [] }, [TARGET_ID]: { inventory: [] } },
      flags,
    }),
  );
}

function makeRoomBundle(exits: readonly Exit[]) {
  const base = makeBundle();
  return {
    ...base,
    rooms: catalogueOf([
      {
        id: ROOM_ID,
        title: 'Room A',
        description: 'A room.',
        exits,
        entryEffects: [],
        score: 0,
      },
      {
        id: TARGET_ID,
        title: 'Room B',
        description: 'B room.',
        exits: [],
        entryEffects: [],
        score: 0,
      },
    ]),
  };
}

function exit(
  overrides: Partial<Exit> & Pick<Exit, 'direction' | 'targetRoomId'>,
): Exit {
  return { preconditions: [], ...overrides };
}

const GO_EAST: Command = { kind: 'go', direction: 'east' };

describe('C-GLO traversal seam (feature plan §State, §Runtime contracts)', () => {
  it('C-GLO-01: canTraverse returns true when every precondition holds', async () => {
    const createWorld = await loadCreateWorld();
    const bundle = makeRoomBundle([]);
    const world = createWorld({
      bundle,
      evaluator: createConditionEvaluator(),
      random: new FakeRandom([0]),
    });
    const state = makeState({ 'gate-open': true });
    const openExit = exit({
      direction: 'east',
      targetRoomId: TARGET_ID,
      preconditions: [{ kind: 'flag-set', flag: 'gate-open' }],
    });

    expect(world.canTraverse(openExit, state)).toBe(true);
  });

  it('C-GLO-02: canTraverse returns false when any precondition is unmet', async () => {
    const createWorld = await loadCreateWorld();
    const bundle = makeRoomBundle([]);
    const world = createWorld({
      bundle,
      evaluator: createConditionEvaluator(),
      random: new FakeRandom([0]),
    });
    const state = makeState({ 'gate-open': false });
    const shutExit = exit({
      direction: 'east',
      targetRoomId: TARGET_ID,
      preconditions: [{ kind: 'flag-set', flag: 'gate-open' }],
    });

    expect(world.canTraverse(shutExit, state)).toBe(false);
  });

  it('C-GLO-03: canTraverse returns true for an exit with no preconditions', async () => {
    const createWorld = await loadCreateWorld();
    const bundle = makeRoomBundle([]);
    const world = createWorld({
      bundle,
      evaluator: createConditionEvaluator(),
      random: new FakeRandom([0]),
    });
    const state = makeState();

    expect(
      world.canTraverse(
        exit({ direction: 'north', targetRoomId: TARGET_ID }),
        state,
      ),
    ).toBe(true);
  });

  it('C-GLO-07: canTraverse builds the go context from the exit own direction', async () => {
    const createWorld = await loadCreateWorld();
    let seenDirection: string | undefined;
    const evaluator: ConditionEvaluator = {
      evaluate(_condition, _state, context) {
        seenDirection =
          context.command?.kind === 'go'
            ? context.command.direction
            : undefined;
        return true;
      },
    };
    const bundle = makeRoomBundle([]);
    const world = createWorld({
      bundle,
      evaluator,
      random: new FakeRandom([0]),
    });
    const state = makeState();
    const westExit = exit({
      direction: 'west',
      targetRoomId: TARGET_ID,
      preconditions: [{ kind: 'flag-set', flag: 'any' }],
    });

    world.canTraverse(westExit, state);

    expect(seenDirection).toBe('west');
  });
});

function engineWith(world: World, exits: readonly Exit[]) {
  const bundle = makeRoomBundle(exits);
  // RuleEngine gains a world dependency so it delegates traversal (plan §Runtime contracts).
  // The cast keeps this test focused on delegation behaviour; the real API shape lands in S1.
  return createRuleEngine({
    bundle,
    evaluator: createConditionEvaluator(),
    random: new FakeRandom([0]),
    world,
  } as unknown as Parameters<typeof createRuleEngine>[0]);
}

describe('C-GLO RuleEngine delegates to World.canTraverse (feature plan §Runtime contracts)', () => {
  it('C-GLO-04: go to a blocked exit returns one in-world denial line and no state mutation', () => {
    // Preconditions WOULD hold (flag set), but world says blocked — proves delegation.
    const blockedExit = exit({
      direction: 'east',
      targetRoomId: TARGET_ID,
      preconditions: [{ kind: 'flag-set', flag: 'open' }],
      blockedText: 'The gate is shut tight.',
    });
    const state = makeState({ open: true });
    const before = JSON.stringify({
      player: state.player,
      flags: state.flags,
      rooms: state.rooms,
    });
    const world: World = {
      getRoom: (): ReturnType<World['getRoom']> => undefined,
      canTraverse: () => false,
    };
    const engine = engineWith(world, [blockedExit]);

    const messages = engine.check(GO_EAST, state);

    expect(messages).toEqual(['The gate is shut tight.']);
    expect(
      JSON.stringify({
        player: state.player,
        flags: state.flags,
        rooms: state.rooms,
      }),
    ).toBe(before);
  });

  it('C-GLO-05: go to an open exit returns no denial', () => {
    // Preconditions WOULD fail (flag not set), but world says open — proves delegation.
    const openExit = exit({
      direction: 'east',
      targetRoomId: TARGET_ID,
      preconditions: [{ kind: 'flag-set', flag: 'open' }],
    });
    const world: World = {
      getRoom: (): ReturnType<World['getRoom']> => undefined,
      canTraverse: () => true,
    };
    const engine = engineWith(world, [openExit]);

    expect(engine.check(GO_EAST, makeState())).toEqual([]);
  });

  it('C-GLO-04: blocked exit without blockedText uses the canonical fallback denial', () => {
    const blockedExit = exit({
      direction: 'east',
      targetRoomId: TARGET_ID,
      preconditions: [{ kind: 'flag-set', flag: 'open' }],
    });
    const world: World = {
      getRoom: (): ReturnType<World['getRoom']> => undefined,
      canTraverse: () => false,
    };
    const engine = engineWith(world, [blockedExit]);

    expect(engine.check(GO_EAST, makeState({ open: true }))).toEqual([
      'That way is closed for now.',
    ]);
  });

  it('C-GLO-06: RuleEngine delegates the traversal decision to World.canTraverse (single owner)', () => {
    // Preconditions WOULD hold, but world returns false and records the call.
    const theExit = exit({
      direction: 'east',
      targetRoomId: TARGET_ID,
      preconditions: [{ kind: 'flag-set', flag: 'open' }],
      blockedText: 'Blocked by world.',
    });
    let calls = 0;
    let seenDirection: string | undefined;
    const world: World = {
      getRoom: (): ReturnType<World['getRoom']> => undefined,
      canTraverse(receivedExit) {
        calls += 1;
        seenDirection = receivedExit.direction;
        expect(receivedExit.targetRoomId).toBe(TARGET_ID);
        return false;
      },
    };
    const engine = engineWith(world, [theExit]);

    const messages = engine.check(GO_EAST, makeState({ open: true }));

    expect(calls).toBe(1);
    expect(seenDirection).toBe('east');
    expect(messages).toEqual(['Blocked by world.']);
  });
});
