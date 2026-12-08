// Red-first acceptance for the pre-existing Pattern Mill reply defects
// (branch content/menu-prompt-labels, PB-01 and PB-04 family). Every
// collaborator is injected by authoredGame(): MemoryStorage, FixedClock,
// FakeRandom and RecordingBus from tests/fixtures/persistence.ts. No real
// storage, wall clock, Math.random, network or browser is used.

import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import type { Command } from '../../src/core/commands/Command';
import {
  getCommandHandler,
  UNKNOWN_COMMAND_MESSAGE,
} from '../../src/core/commands/verbs/index';
import type { Effect } from '../../src/core/effects/Effect';
import type { GameEvent } from '../../src/core/events/GameEvent';
import type { GameState, GameStateDto } from '../../src/core/GameState';
import { makeTurnContext } from '../fixtures/parser';
import {
  authoredBundle,
  authoredGame,
  authoredState,
  changedFlags,
  messageTexts,
  readSave,
} from '../fixtures/authored';

const BELL_ROOM = 'room-bobbin-window';
const COLOUR_ROOM = 'room-colour-court';
const SELVEDGE_ROOM = 'room-endless-selvedge';
const THREADING_ROOM = 'room-threading-order';
const MEND_PUZZLE = 'puzzle-mend-the-bell';
const DRESS_THE_WARP = 'puzzle-dress-the-warp';
const SHADE_CARDS = 'scenery-shade-cards';
const STEP_HANGERS = 'scenery-step-hangers';
const ELSE_PLATE = 'item-else-plate';
const USE_REFUSAL = 'That does not fit the mechanism here.';
const PUT_NUDGE =
  'That does not fit as a use. Put shade cards on step hangers instead.';

// The accepted neutral wording replacing the false code-owned ring claim
// (puzzles.yaml L12-23 owns the mechanic and the solved line; the wire prose at
// rooms.yaml L357-360 supplies "empty hook").
const NEUTRAL_SEAT_LINE = "The wire seats on the intake bell's empty hook.";
const FALSE_RING_LINE =
  'The wire seats on the intake bell and the bell rings round.';

// Accepted scenery descriptions from rooms.yaml L157-159, L228-230 and the
// code-owned exit frame entry at InteractionRules.ts L173-177.
const CASE_RAIL_LINE =
  "Her case rail runs the loom's length with one labelled case after another. This is case select, for the patterns that say pick one from many.";
const WHIST_TABLE_LINE =
  "The plate that carries the condition lies on the whist table's felt instead.";
const EXIT_FRAME_LINE = 'The exit frame waits for the plate that reads until.';

const MILL_PROGRESS: GameStateDto['progress'][number] = {
  worldId: 'world-wjec-gcse-computer-science-2025-spec',
  areaId: 'area-1-4-programming-constructs',
  visitedRooms: [BELL_ROOM],
  completedTopics: [],
  earnedScore: 0,
  maxScore: 14,
};

interface Observation {
  readonly batch: readonly GameEvent[];
  readonly before: GameStateDto;
  readonly after: GameStateDto;
}

function observe(
  raw: string,
  options: Parameters<typeof authoredState>[0] = {},
): Observation {
  const fixture = authoredGame({
    state: authoredState({ progress: [MILL_PROGRESS], ...options }),
  });
  const before = readSave(fixture.game, fixture.storage).dto.state;
  fixture.bus.batches.length = 0;
  const batch = fixture.game.submit(raw);
  const after = readSave(fixture.game, fixture.storage).dto.state;
  return { batch, before, after };
}

// Derive the solved line from the accepted puzzle card rather than duplicating
// its prose in this test.
function authoredSolveLine(): string {
  const puzzle = authoredBundle.puzzles.getById(MEND_PUZZLE);
  const message = puzzle?.onSolve.find(
    (effect): effect is Extract<Effect, { readonly kind: 'message' }> =>
      effect.kind === 'message',
  );
  if (message === undefined) {
    throw new Error(`'${MEND_PUZZLE}' must carry an authored message effect.`);
  }
  return message.text;
}

// The Threading Order, optionally with the dressing puzzle solved. Solving it
// releases the shade cards from puzzle-item protection; leaving it unsolved
// keeps them protected.
function threadingState(isPuzzleSolved: boolean): GameState {
  const base = authoredState({ roomId: THREADING_ROOM });
  if (!isPuzzleSolved) return base;
  return authoredState({
    roomId: THREADING_ROOM,
    puzzles: { ...base.puzzles, [DRESS_THE_WARP]: { phase: 'solved' } },
  });
}

function stateSnapshot(state: GameState): string {
  return JSON.stringify(state);
}

// Resolve the typed command through the real seam, then run its handler. The
// handler returns effects and never mutates state, so the caller can compare
// the injected state before and after.
function handlerEffects(
  raw: string,
  state: GameState,
): { readonly command: Command; readonly effects: readonly Effect[] } {
  const command = resolveGameCommand(raw, state, authoredBundle);
  const handler = getCommandHandler(command);
  if (handler === undefined) {
    throw new Error(`No command handler for ${command.kind}.`);
  }
  const context = makeTurnContext({ state, bundle: authoredBundle, command });
  return { command, effects: handler(command, context) };
}

function expectSceneryExamineLeftStateAlone(observed: Observation): void {
  expect(changedFlags(observed.batch)).toEqual([]);
  expect(observed.batch.filter((event) => event.type !== 'message')).toEqual(
    [],
  );
  expect(observed.after.flags).toEqual(observed.before.flags);
  expect(observed.after.player.inventory).toEqual(
    observed.before.player.inventory,
  );
  expect(observed.after.rooms).toEqual(observed.before.rooms);
  expect(observed.after.puzzles).toEqual(observed.before.puzzles);
  expect(observed.after.progress).toEqual(observed.before.progress);
}

describe('Pattern Mill interaction replies (content/menu-prompt-labels)', () => {
  it('PB-01: seating the wire without the re-lettered plate is neutral and claims no ring', () => {
    const observed = observe('use bell wire on intake bell', {
      roomId: BELL_ROOM,
      heldItems: ['item-bell-wire'],
    });

    expect(messageTexts(observed.batch)).toEqual([NEUTRAL_SEAT_LINE]);
    expect(changedFlags(observed.batch)).toEqual(['bell-wire-seated']);
    expect(
      observed.batch.filter((event) => event.type === 'puzzle-solved'),
    ).toEqual([]);
    expect(observed.after.flags['bell-mended']).not.toBe(true);
    expect(observed.after.puzzles[MEND_PUZZLE]?.phase).not.toBe('solved');
  });

  it('PB-01-02: seating the wire after the plate solves with the authored line and no code-owned ring claim', () => {
    const observed = observe('use bell wire on intake bell', {
      roomId: BELL_ROOM,
      heldItems: ['item-bell-wire'],
      flags: { 'addressing-plate-re-lettered': true },
    });
    const texts = messageTexts(observed.batch);

    expect(texts).toContain(authoredSolveLine());
    expect(texts).toContain(NEUTRAL_SEAT_LINE);
    expect(texts).not.toContain(FALSE_RING_LINE);
    expect(observed.after.puzzles[MEND_PUZZLE]?.phase).toBe('solved');
    expect(observed.after.flags['bell-mended']).toBe(true);
    expect(
      observed.batch.filter((event) => event.type === 'puzzle-solved'),
    ).toHaveLength(1);
  });

  it('PB-04: examine case rail prints its registered scenery description', () => {
    const observed = observe('examine case rail', { roomId: COLOUR_ROOM });

    expect(messageTexts(observed.batch)).toEqual([CASE_RAIL_LINE]);
    expectSceneryExamineLeftStateAlone(observed);
  });

  it('PB-04-02: examine whist table prints its registered scenery description', () => {
    const observed = observe('examine whist table', { roomId: SELVEDGE_ROOM });

    expect(messageTexts(observed.batch)).toEqual([WHIST_TABLE_LINE]);
    expectSceneryExamineLeftStateAlone(observed);
  });

  it('PB-04-03: examine plate frame resolves the exit frame within its own room', () => {
    const observed = observe('examine plate frame', { roomId: SELVEDGE_ROOM });

    expect(messageTexts(observed.batch)).toEqual([EXIT_FRAME_LINE]);
    expectSceneryExamineLeftStateAlone(observed);
  });

  it('PB-04-04: an unregistered noun keeps the canonical generic refusal', () => {
    const observed = observe('examine brass sundial', { roomId: COLOUR_ROOM });

    expect(messageTexts(observed.batch)).toEqual([UNKNOWN_COMMAND_MESSAGE]);
    expectSceneryExamineLeftStateAlone(observed);
  });
});

// parser-prose-surface.md §4: when `use` matches no row but the PUT path can
// succeed for the same pair, the USE handler corrects the verb in voice and
// changes no state. The nudge never runs the PUT.
describe('verb nudge (parser-prose-surface.md §4)', () => {
  it('P-24: use <item> on <target> with a workable PUT row nudges towards put and changes no state', () => {
    const state = threadingState(true);
    const before = stateSnapshot(state);

    const { command, effects } = handlerEffects(
      'use shade cards on step hangers',
      state,
    );

    expect(command).toEqual({
      kind: 'use',
      itemId: SHADE_CARDS,
      targetId: STEP_HANGERS,
    });
    expect(effects).toEqual([{ kind: 'message', text: PUT_NUDGE }]);
    expect(stateSnapshot(state)).toBe(before);
  });

  it('P-25: the bare pair form use <item> <target> resolves and nudges the same way', () => {
    const state = threadingState(true);
    const before = stateSnapshot(state);

    const { command, effects } = handlerEffects(
      'use shade cards step hangers',
      state,
    );

    expect(command).toEqual({
      kind: 'use',
      itemId: SHADE_CARDS,
      targetId: STEP_HANGERS,
    });
    expect(effects).toEqual([{ kind: 'message', text: PUT_NUDGE }]);
    expect(stateSnapshot(state)).toBe(before);
  });

  it('P-26: use <item> on <target> without a PUT row keeps the existing refusal and changes no state', () => {
    const state = threadingState(true);
    const before = stateSnapshot(state);

    const { command, effects } = handlerEffects(
      'use else plate on step hangers',
      state,
    );

    expect(command).toEqual({
      kind: 'use',
      itemId: ELSE_PLATE,
      targetId: STEP_HANGERS,
    });
    expect(effects).toEqual([{ kind: 'message', text: USE_REFUSAL }]);
    expect(stateSnapshot(state)).toBe(before);
  });

  it('P-27: a matching PUT row whose item is protected by an unsolved puzzle still nudges towards put and changes no state', () => {
    const state = threadingState(false);
    const before = stateSnapshot(state);

    const { effects } = handlerEffects(
      'use shade cards on step hangers',
      state,
    );

    expect(effects).toEqual([{ kind: 'message', text: PUT_NUDGE }]);
    expect(stateSnapshot(state)).toBe(before);
  });
});
