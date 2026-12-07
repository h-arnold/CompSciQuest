// Red-first tests for the rubbish-chute hazard (hazards.md §2-§4;
// shared-rules.md §4/§5; matrix rows RC-HAZ-01 to RC-HAZ-06 and RC-HAZ-08).
// The trigger is the fixture card's `on-item-used` for the chute; the authored
// card is not required. Every collaborator is injected: no authored YAML, real
// storage, clock, Math.random or network is used.
import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import { getCommandHandler } from '../../src/core/commands/verbs/index';
import { createEffectApplier } from '../../src/core/effects/EffectApplier';
import type { GameState } from '../../src/core/GameState';
import type { ContentBundle } from '../../src/content/ContentBundle';
import {
  eventTypes,
  loadConditionEvaluatorFactory,
  loadHazardSystemFactory,
  snapshot,
  turnContext,
  type ReactionSystemContract,
} from '../fixtures/mechanics';
import { FakeRandom, loadSession } from '../fixtures/persistence';
import { FIXED_USE_REFUSAL } from '../fixtures/booleProducers';
import {
  CARTRIDGE_ID,
  CHUTE_HAZARD_ID,
  CHUTE_ID,
  ENTRANCE_HALL_ID,
  cartridgeItem,
  chuteBundle,
  chuteHazard,
  chuteItem,
  chuteState,
} from '../fixtures/rubbishChute';

async function systemFor(
  state: GameState,
  bundle: ContentBundle,
): Promise<ReactionSystemContract> {
  const createEvaluator = await loadConditionEvaluatorFactory();
  const createHazards = await loadHazardSystemFactory();
  return createHazards({
    bundle,
    evaluator: createEvaluator(),
    random: new FakeRandom([0]),
    applier: createEffectApplier(state, {
      random: new FakeRandom([0]),
      bundle,
    }),
  });
}

function hazardBundle(): ContentBundle {
  return chuteBundle({ hazards: [chuteHazard()] });
}

function cartridgeBundle(): ContentBundle {
  return chuteBundle({
    hazards: [chuteHazard()],
    items: [chuteItem(), cartridgeItem()],
  });
}

describe('rubbish-chute hazard (hazards.md §2-§4; shared-rules.md §4)', () => {
  it('RC-HAZ-01: use chute fires the on-item-used hazard, costs a life and moves to the entrance hall', async () => {
    const state = chuteState({ lives: 2 });
    const bundle = hazardBundle();
    const command = resolveGameCommand('use chute', state, bundle);
    expect(command).toEqual({ kind: 'use', itemId: CHUTE_ID });
    const turn = state.turn;
    const system = await systemFor(state, bundle);

    const events = system.react(turnContext(state, { command, bundle }), []);

    expect(eventTypes(events)).toEqual(
      expect.arrayContaining([
        'hazard-triggered',
        'message',
        'lives-changed',
        'room-entered',
      ]),
    );
    expect(
      events.find((event) => event.type === 'hazard-triggered'),
    ).toMatchObject({ hazardId: CHUTE_HAZARD_ID });
    expect(events).toContainEqual({ type: 'lives-changed', lives: 1 });
    expect(events.find((event) => event.type === 'room-entered')).toMatchObject(
      {
        room: { id: ENTRANCE_HALL_ID },
      },
    );
    expect(state.player.position.roomId).toBe(ENTRANCE_HALL_ID);
    // Same area: the move triggers no area-entry reset, so the lost life stays.
    expect(state.player.lives).toBe(1);
    expect(state.hazards[CHUTE_HAZARD_ID]).toEqual({
      timesFired: 1,
      lastFiredTurn: turn,
    });
  });

  it('RC-HAZ-02: examine chute does not fire the hazard and changes nothing', async () => {
    const state = chuteState({ lives: 2 });
    const bundle = hazardBundle();
    const command = resolveGameCommand('examine chute', state, bundle);
    expect(command).toEqual({ kind: 'examine', targetId: CHUTE_ID });
    const system = await systemFor(state, bundle);
    const before = snapshot(state);

    const events = system.react(turnContext(state, { command, bundle }), []);

    expect(events).toEqual([]);
    expect(snapshot(state)).toBe(before);
  });

  it('RC-HAZ-03: use cartridge on chute does not fire the chute hazard', async () => {
    const state = chuteState({ lives: 2, inventory: [CARTRIDGE_ID] });
    const bundle = cartridgeBundle();
    const command = resolveGameCommand(
      'use comic sans cartridge on chute',
      state,
      bundle,
    );
    expect(command).toEqual({
      kind: 'use',
      itemId: CARTRIDGE_ID,
      targetId: CHUTE_ID,
    });
    const system = await systemFor(state, bundle);
    const before = snapshot(state);

    const events = system.react(turnContext(state, { command, bundle }), []);

    expect(events).toEqual([]);
    expect(snapshot(state)).toBe(before);
  });

  it('RC-HAZ-04: put cartridge in chute does not fire the use hazard', async () => {
    const state = chuteState({ lives: 2, inventory: [CARTRIDGE_ID] });
    const bundle = cartridgeBundle();
    const command = resolveGameCommand(
      'put comic sans cartridge in chute',
      state,
      bundle,
    );
    expect(command).toEqual({
      kind: 'put',
      itemId: CARTRIDGE_ID,
      targetId: CHUTE_ID,
    });
    const system = await systemFor(state, bundle);
    const before = snapshot(state);

    const events = system.react(turnContext(state, { command, bundle }), []);

    expect(events).toEqual([]);
    expect(snapshot(state)).toBe(before);
  });

  it('RC-HAZ-05: the use fallback line is spoken and the hazard still fires', async () => {
    const state = chuteState({ lives: 2 });
    const bundle = hazardBundle();
    const command = resolveGameCommand('use chute', state, bundle);
    const context = turnContext(state, { command, bundle });
    const handler = getCommandHandler(command);
    const useEffects = handler?.(command, context) ?? [];
    const applier = createEffectApplier(state, {
      random: new FakeRandom([0]),
      bundle,
    });
    const useEvents = useEffects.flatMap((effect) => applier.apply(effect));
    expect(useEvents).toEqual([{ type: 'message', text: FIXED_USE_REFUSAL }]);
    const system = await systemFor(state, bundle);

    const events = system.react(context, useEvents);

    expect(eventTypes(events)).toContain('hazard-triggered');
    expect(state.player.lives).toBe(1);
  });

  it('RC-HAZ-06: look in chute resolves to use chute, so the hazard fires', async () => {
    const state = chuteState({ lives: 2 });
    const bundle = hazardBundle();
    const command = resolveGameCommand('look in chute', state, bundle);
    const system = await systemFor(state, bundle);

    const events = system.react(turnContext(state, { command, bundle }), []);

    expect(eventTypes(events)).toContain('hazard-triggered');
    expect(state.player.lives).toBe(1);
    expect(state.player.position.roomId).toBe(ENTRANCE_HALL_ID);
  });

  it('RC-HAZ-08: a fatal use leaves game over to the Session after lives reach zero', async () => {
    const state = chuteState({ lives: 1 });
    const bundle = hazardBundle();
    const command = resolveGameCommand('use chute', state, bundle);
    const system = await systemFor(state, bundle);

    const events = system.react(turnContext(state, { command, bundle }), []);

    expect(events).toContainEqual({ type: 'lives-changed', lives: 0 });
    expect(events.some((event) => event.type === 'game-over')).toBe(false);
    const session = await loadSession(state, bundle);
    const observed = session.observe(events);
    expect(state.status).toBe('lost');
    expect(observed).toContainEqual({
      type: 'game-over',
      reason: 'lives exhausted',
      finalScore: state.score,
    });
  });
});
