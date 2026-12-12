// Red tests for the TADS fuse/daemon scheduler (shared-rules.md §6, §2, §12;
// hazards.md §2). The clock and randomness are injected fakes; no real time.
import { describe, expect, it } from 'vitest';
import { createEffectApplier } from '../../src/core/effects/EffectApplier';
import type { GameEvent } from '../../src/core/events/GameEvent';
import type { GameState } from '../../src/core/GameState';
import { FakeRandom } from '../fixtures/persistence';
import {
  eventTypes,
  hazard,
  hazardSystemFor,
  loadComposedReactionFactory,
  loadSchedulerFactory,
  mechanicsState,
  recordingComposedReactionDependencies,
  scheduled,
  snapshot,
  turnContext,
} from '../fixtures/mechanics';

// The injected applier is a named collaborator; the scheduler owns no state of
// its own beyond the schedule carried by the turn context.
function applierFor(state: GameState) {
  return createEffectApplier(state, { random: new FakeRandom([0]) });
}

function triggeredIds(events: readonly GameEvent[]): string[] {
  return events
    .filter(
      (event): event is Extract<GameEvent, { type: 'hazard-triggered' }> =>
        event.type === 'hazard-triggered',
    )
    .map((event) => event.hazardId);
}

function scheduledEvents(events: readonly GameEvent[]): GameEvent[] {
  return events.filter((event) => event.type === 'scheduled');
}

describe('scheduler (shared-rules.md §6)', () => {
  it('H-SCHED-02: a fuse at one turn counts down, fires at zero and is removed', async () => {
    const createScheduler = await loadSchedulerFactory();
    const state = mechanicsState({
      schedule: [
        scheduled({
          id: 'fuse-one',
          kind: 'fuse',
          remainingTurns: 1,
          effect: { kind: 'message', text: 'The fuse burned out.' },
        }),
      ],
    });
    const scheduler = createScheduler({ applier: applierFor(state) });

    const events = scheduler.tick(turnContext(state), state);

    expect(
      events.some(
        (event) =>
          event.type === 'message' && event.text === 'The fuse burned out.',
      ),
    ).toBe(true);
    expect(state.schedule).toEqual([]);
  });

  it('H-SCHED-03: a daemon resets to repeatEveryTurns, not its initial countdown', async () => {
    const createScheduler = await loadSchedulerFactory();
    const state = mechanicsState({
      schedule: [
        scheduled({
          id: 'daemon-three',
          kind: 'daemon',
          remainingTurns: 1,
          repeatEveryTurns: 3,
          effect: { kind: 'message', text: 'The daemon woke.' },
        }),
      ],
    });
    const scheduler = createScheduler({ applier: applierFor(state) });

    const events = scheduler.tick(turnContext(state), state);

    expect(
      events.some(
        (event) =>
          event.type === 'message' && event.text === 'The daemon woke.',
      ),
    ).toBe(true);
    expect(state.schedule[0]?.remainingTurns).toBe(3);
  });

  it('H-SCHED-04: scheduled events fire in save-array order and the scheduler runs first in phase 4', async () => {
    const createScheduler = await loadSchedulerFactory();
    const createComposedReaction = await loadComposedReactionFactory();
    const state = mechanicsState({
      schedule: [
        scheduled({
          id: 'first',
          effect: { kind: 'message', text: 'first tick' },
        }),
        scheduled({
          id: 'second',
          effect: { kind: 'message', text: 'second tick' },
        }),
      ],
    });
    const scheduler = createScheduler({ applier: applierFor(state) });
    const trace: string[] = [];
    const systems = recordingComposedReactionDependencies(trace, scheduler);
    const react = createComposedReaction(systems);

    const events = react(turnContext(state), []);

    expect(trace[0]).toBe('scheduler');
    expect(
      events
        .filter(
          (event): event is Extract<GameEvent, { type: 'message' }> =>
            event.type === 'message',
        )
        .map((event) => event.text),
    ).toEqual(['first tick', 'second tick']);
  });

  it('P-01: daemon without repeatEveryTurns materialises it from remainingTurns at registration', async () => {
    const createScheduler = await loadSchedulerFactory();
    const state = mechanicsState();
    const applier = applierFor(state);

    const registered = applier.apply({
      kind: 'schedule',
      event: scheduled({
        id: 'daemon-default',
        kind: 'daemon',
        remainingTurns: 3,
        effect: { kind: 'message', text: 'The daemon woke.' },
      }),
    });

    expect(registered).toEqual([
      {
        type: 'scheduled',
        eventId: 'daemon-default',
        kind: 'daemon',
        remainingTurns: 3,
      },
    ]);
    expect(state.schedule).toHaveLength(1);
    expect(state.schedule[0]?.repeatEveryTurns).toBe(3);

    const scheduler = createScheduler({ applier });
    const tickTexts = (): string[] =>
      scheduler
        .tick(turnContext(state))
        .filter(
          (event): event is Extract<GameEvent, { type: 'message' }> =>
            event.type === 'message',
        )
        .map((event) => event.text);

    expect(tickTexts()).toEqual([]);
    expect(tickTexts()).toEqual([]);
    expect(tickTexts()).toEqual(['The daemon woke.']);
    expect(state.schedule[0]?.remainingTurns).toBe(3);
    expect(tickTexts()).toEqual([]);
    expect(tickTexts()).toEqual([]);
    expect(tickTexts()).toEqual(['The daemon woke.']);
  });

  it('P-01: explicit repeatEveryTurns and fuse registration are unchanged', async () => {
    const createScheduler = await loadSchedulerFactory();
    const state = mechanicsState();
    const applier = applierFor(state);
    applier.apply({
      kind: 'schedule',
      event: scheduled({
        id: 'daemon-explicit',
        kind: 'daemon',
        remainingTurns: 2,
        repeatEveryTurns: 5,
        effect: { kind: 'message', text: 'The explicit daemon woke.' },
      }),
    });
    applier.apply({
      kind: 'schedule',
      event: scheduled({
        id: 'fuse-control',
        kind: 'fuse',
        remainingTurns: 1,
        effect: { kind: 'message', text: 'The control fuse burned out.' },
      }),
    });
    expect(state.schedule[0]?.repeatEveryTurns).toBe(5);

    const scheduler = createScheduler({ applier });
    const firstTexts = scheduler
      .tick(turnContext(state))
      .filter(
        (event): event is Extract<GameEvent, { type: 'message' }> =>
          event.type === 'message',
      )
      .map((event) => event.text);
    expect(firstTexts).toEqual(['The control fuse burned out.']);
    expect(state.schedule.map((entry) => entry.id)).toEqual([
      'daemon-explicit',
    ]);

    const secondTexts = scheduler
      .tick(turnContext(state))
      .filter(
        (event): event is Extract<GameEvent, { type: 'message' }> =>
          event.type === 'message',
      )
      .map((event) => event.text);
    expect(secondTexts).toEqual(['The explicit daemon woke.']);
    expect(state.schedule[0]?.remainingTurns).toBe(5);
  });

  it('P-16: tick emits a fire-time scheduled event at remainingTurns 0', async () => {
    const createScheduler = await loadSchedulerFactory();
    const state = mechanicsState({
      schedule: [
        scheduled({
          id: 'fuse-p16',
          kind: 'fuse',
          remainingTurns: 1,
          effect: { kind: 'message', text: 'The fuse effect fired.' },
        }),
        scheduled({
          id: 'daemon-p16',
          kind: 'daemon',
          remainingTurns: 1,
          repeatEveryTurns: 2,
          effect: { kind: 'message', text: 'The daemon effect fired.' },
        }),
      ],
    });
    const scheduler = createScheduler({ applier: applierFor(state) });

    const first = scheduler.tick(turnContext(state));

    expect(first.filter((event) => event.type === 'scheduled')).toEqual([
      {
        type: 'scheduled',
        eventId: 'fuse-p16',
        kind: 'fuse',
        remainingTurns: 0,
      },
      {
        type: 'scheduled',
        eventId: 'daemon-p16',
        kind: 'daemon',
        remainingTurns: 0,
      },
    ]);
    expect(
      first
        .filter(
          (event): event is Extract<GameEvent, { type: 'message' }> =>
            event.type === 'message',
        )
        .map((event) => event.text),
    ).toEqual(['The fuse effect fired.', 'The daemon effect fired.']);
    expect(state.schedule.map((entry) => entry.id)).toEqual(['daemon-p16']);
    expect(state.schedule[0]?.remainingTurns).toBe(2);

    expect(scheduler.tick(turnContext(state))).toEqual([]);

    const third = scheduler.tick(turnContext(state));
    expect(third.filter((event) => event.type === 'scheduled')).toEqual([
      {
        type: 'scheduled',
        eventId: 'daemon-p16',
        kind: 'daemon',
        remainingTurns: 0,
      },
    ]);
    expect(state.schedule[0]?.remainingTurns).toBe(2);
  });

  it('P-16: on-schedule hazard matches only a fire-time scheduled event', async () => {
    const definition = hazard({
      id: 'hazard-on-fuse',
      trigger: { kind: 'on-schedule', eventId: 'fuse-p16' },
      effects: [
        { kind: 'message', text: 'The timed trap springs.' },
        { kind: 'change-lives', delta: -1, reason: 'timed trap' },
      ],
    });

    const early = mechanicsState({ turn: 12 });
    const earlySystem = await hazardSystemFor([definition], early);
    const before = snapshot(early);
    expect(
      earlySystem.react(turnContext(early), [
        {
          type: 'scheduled',
          eventId: 'fuse-p16',
          kind: 'fuse',
          remainingTurns: 2,
        },
      ]),
    ).toEqual([]);
    expect(snapshot(early)).toBe(before);

    const due = mechanicsState({ turn: 12 });
    const dueSystem = await hazardSystemFor([definition], due);
    const events = dueSystem.react(turnContext(due), [
      {
        type: 'scheduled',
        eventId: 'fuse-p16',
        kind: 'fuse',
        remainingTurns: 0,
      },
    ]);

    expect(eventTypes(events)).toContain('hazard-triggered');
    expect(
      events
        .filter(
          (event): event is Extract<GameEvent, { type: 'message' }> =>
            event.type === 'message',
        )
        .map((event) => event.text),
    ).toEqual(['The timed trap springs.']);
    expect(due.player.lives).toBe(2);
    expect(due.hazards['hazard-on-fuse']).toEqual({
      timesFired: 1,
      lastFiredTurn: 12,
    });
  });

  it('P-16: composed phase 4 delivers the fire-time event to hazards in the same pass', async () => {
    const createScheduler = await loadSchedulerFactory();
    const createComposedReaction = await loadComposedReactionFactory();
    const registering = hazard({
      id: 'hazard-register',
      trigger: { kind: 'on-turn' },
      once: true,
      effects: [
        {
          kind: 'schedule',
          event: {
            id: 'fuse-p16',
            kind: 'fuse',
            remainingTurns: 2,
            effect: { kind: 'message', text: 'The fuse effect fired.' },
          },
        },
        {
          kind: 'schedule',
          event: {
            id: 'daemon-p16',
            kind: 'daemon',
            remainingTurns: 2,
            repeatEveryTurns: 2,
            effect: { kind: 'message', text: 'The daemon effect fired.' },
          },
        },
      ],
    });
    const onFuse = hazard({
      id: 'hazard-on-fuse',
      trigger: { kind: 'on-schedule', eventId: 'fuse-p16' },
      effects: [
        { kind: 'message', text: 'The timed trap springs.' },
        { kind: 'change-lives', delta: -1, reason: 'timed trap' },
      ],
    });
    const onDaemon = hazard({
      id: 'hazard-on-daemon',
      trigger: { kind: 'on-schedule', eventId: 'daemon-p16' },
      effects: [
        { kind: 'message', text: 'The repeating trap springs.' },
        { kind: 'change-lives', delta: -1, reason: 'repeating trap' },
      ],
    });
    const other = hazard({
      id: 'hazard-other',
      trigger: { kind: 'on-schedule', eventId: 'other-event' },
      effects: [{ kind: 'message', text: 'Never fires.' }],
    });
    const definitions = [registering, onFuse, onDaemon, other];
    const state = mechanicsState({ turn: 10 });
    const hazards = await hazardSystemFor(definitions, state);
    const scheduler = createScheduler({ applier: applierFor(state) });
    const trace: string[] = [];
    const react = createComposedReaction({
      ...recordingComposedReactionDependencies(trace, scheduler),
      hazards,
    });
    const bumpTurn = (): void => {
      (state as { turn: number }).turn += 1;
    };

    const registrationTurn = react(turnContext(state), []);
    expect(scheduledEvents(registrationTurn)).toEqual([
      {
        type: 'scheduled',
        eventId: 'fuse-p16',
        kind: 'fuse',
        remainingTurns: 2,
      },
      {
        type: 'scheduled',
        eventId: 'daemon-p16',
        kind: 'daemon',
        remainingTurns: 2,
      },
    ]);
    expect(state.hazards['hazard-on-fuse']).toBeUndefined();
    expect(state.hazards['hazard-on-daemon']).toBeUndefined();
    expect(state.player.lives).toBe(3);

    bumpTurn();
    const quietFirst = react(turnContext(state), []);
    expect(triggeredIds(quietFirst)).toEqual([]);

    bumpTurn();
    const fireTurn = react(turnContext(state), []);
    expect(scheduledEvents(fireTurn)).toEqual([
      {
        type: 'scheduled',
        eventId: 'fuse-p16',
        kind: 'fuse',
        remainingTurns: 0,
      },
      {
        type: 'scheduled',
        eventId: 'daemon-p16',
        kind: 'daemon',
        remainingTurns: 0,
      },
    ]);
    expect(triggeredIds(fireTurn)).toEqual([
      'hazard-on-fuse',
      'hazard-on-daemon',
    ]);
    expect(
      fireTurn
        .filter(
          (event): event is Extract<GameEvent, { type: 'message' }> =>
            event.type === 'message',
        )
        .map((event) => event.text),
    ).toEqual([
      'The fuse effect fired.',
      'The daemon effect fired.',
      'The timed trap springs.',
      'The repeating trap springs.',
    ]);
    expect(state.player.lives).toBe(1);
    expect(state.hazards['hazard-on-fuse']).toEqual({
      timesFired: 1,
      lastFiredTurn: 12,
    });
    expect(state.schedule.map((entry) => entry.id)).toEqual(['daemon-p16']);
    expect(state.schedule[0]?.remainingTurns).toBe(2);

    const beforeExtraPass = snapshot(state);
    expect(
      hazards.react(turnContext(state), [
        {
          type: 'scheduled',
          eventId: 'fuse-p16',
          kind: 'fuse',
          remainingTurns: 0,
        },
        {
          type: 'scheduled',
          eventId: 'daemon-p16',
          kind: 'daemon',
          remainingTurns: 0,
        },
      ]),
    ).toEqual([]);
    expect(snapshot(state)).toBe(beforeExtraPass);

    bumpTurn();
    const quietSecond = react(turnContext(state), []);
    expect(triggeredIds(quietSecond)).toEqual([]);

    bumpTurn();
    const daemonTurn = react(turnContext(state), []);
    expect(scheduledEvents(daemonTurn)).toEqual([
      {
        type: 'scheduled',
        eventId: 'daemon-p16',
        kind: 'daemon',
        remainingTurns: 0,
      },
    ]);
    expect(triggeredIds(daemonTurn)).toEqual(['hazard-on-daemon']);
    expect(state.hazards['hazard-on-daemon']).toEqual({
      timesFired: 2,
      lastFiredTurn: 14,
    });
    expect(state.player.lives).toBe(0);
    expect(state.hazards['hazard-other']).toBeUndefined();
  });
});
