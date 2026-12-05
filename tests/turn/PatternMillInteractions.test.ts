// Deterministic turn contracts for the Pattern Mill code fixes. Every
// collaborator is injected, so there is no real storage, clock, random source
// or browser.
import { describe, expect, it } from 'vitest';
import type { GameEvent } from '../../src/core/events/GameEvent';
import type { GameStateDto } from '../../src/core/GameState';
import {
  authoredGame,
  authoredState,
  changedFlags,
  messageTexts,
  readSave,
} from '../fixtures/authored';

const SHED_OPENER_ID = 'npc-the-shed-opener';
const WARP_DRESSER_ID = 'npc-the-warp-dresser';
const SHED_PLATE_ID = 'item-shed-plate';
const ELSE_PLATE_ID = 'item-else-plate';
const SEQUENCE_CARD_ID = 'item-pattern-card-sequence';
const SELECTION_CARD_ID = 'item-pattern-card-selection';
const RATCHET_PUZZLE_ID = 'puzzle-seat-the-ratchet';
const TRAY_LINE =
  "The tray routes by the plate's condition. If the count is twelve or more, the pick lifts. If not, it posts routine. So nine posts routine, twelve lifts and fifteen lifts.";

function patternMillProgress() {
  return {
    worldId: 'world-wjec-gcse-computer-science-2025-spec',
    areaId: 'area-1-4-programming-constructs',
    visitedRooms: ['room-weft-counter'],
    completedTopics: [],
    earnedScore: 0,
    maxScore: 12,
  };
}

function ownersOf(state: GameStateDto, itemId: string): string[] {
  const owners: string[] = [];
  if (state.player.inventory.includes(itemId)) owners.push('player');
  for (const [roomId, room] of Object.entries(state.rooms)) {
    if (room.inventory.includes(itemId)) owners.push(roomId);
  }
  for (const [actorId, npc] of Object.entries(state.npcs)) {
    if (npc.inventory.includes(itemId)) owners.push(actorId);
  }
  return owners;
}

function positiveScores(events: readonly GameEvent[]): readonly GameEvent[] {
  return events.filter(
    (event) => event.type === 'score-changed' && event.delta > 0,
  );
}

// Turn derived activation and stuck counters are owned by PuzzleSystem and
// advance on every turn with a true requirement. They are not part of the
// refusal contract, so the comparison keeps solved puzzle status but omits
// activation phase and counters.
function stableGameplay(state: GameStateDto) {
  return {
    player: {
      inventory: [...state.player.inventory],
      lives: state.player.lives,
      position: state.player.position,
    },
    rooms: state.rooms,
    npcs: state.npcs,
    flags: state.flags,
    progress: state.progress,
    status: state.status,
    hazards: state.hazards,
    hints: state.hints,
    quiz: state.quiz,
    quizAttempts: state.quizAttempts,
    solvedPuzzles: Object.fromEntries(
      Object.entries(state.puzzles)
        .filter(([, record]) => record.phase === 'solved')
        .map(([id]) => [id, true]),
    ),
  };
}

function expectRefusalLeavesGameplayAlone(
  batch: readonly GameEvent[],
  before: GameStateDto,
  after: GameStateDto,
): void {
  expect(changedFlags(batch)).toEqual([]);
  expect(batch.filter((event) => event.type === 'item-moved')).toEqual([]);
  expect(batch.filter((event) => event.type === 'lives-changed')).toEqual([]);
  expect(batch.filter((event) => event.type === 'score-changed')).toEqual([]);
  expect(batch.filter((event) => event.type === 'puzzle-solved')).toEqual([]);
  expect(stableGameplay(after)).toEqual(stableGameplay(before));
}

function ratchetFixture() {
  return authoredGame({
    state: authoredState({
      roomId: 'room-weft-counter',
      heldItems: ['item-slip-tooth'],
      flags: { 'card-count-given': true, 'pass-count-predicted': true },
      progress: [patternMillProgress()],
    }),
  });
}

function platesFixture() {
  return authoredGame({
    state: authoredState({
      roomId: 'room-colour-court',
      heldItems: [SHED_PLATE_ID, ELSE_PLATE_ID],
      progress: [patternMillProgress()],
    }),
  });
}

function dresserFixture() {
  return authoredGame({
    state: authoredState({
      roomId: 'room-threading-order',
      heldItems: [SEQUENCE_CARD_ID],
      progress: [patternMillProgress()],
    }),
  });
}

describe('Pattern Mill turn contracts', () => {
  it('W7PM-01: seating the ratchet needs the extra tooth pried out first', () => {
    const { game, storage } = ratchetFixture();
    const start = readSave(game, storage).dto.state;

    const firstBare = game.submit('use ratchet');
    const firstText = messageTexts(firstBare).join(' ');
    expect(firstText).not.toContain('seats true');
    expect(firstText).toMatch(/tooth/iu);
    expect(firstText).toMatch(/pry/iu);
    expect(changedFlags(firstBare)).not.toContain('counting-ratchet-reseated');
    expect(firstBare).not.toContainEqual({
      type: 'puzzle-solved',
      puzzleId: RATCHET_PUZZLE_ID,
    });
    expectRefusalLeavesGameplayAlone(
      firstBare,
      start,
      readSave(game, storage).dto.state,
    );

    const secondBare = game.submit('use counting ratchet');
    const secondText = messageTexts(secondBare).join(' ');
    expect(secondText).not.toContain('seats true');
    expect(secondText).toMatch(/tooth/iu);
    expect(changedFlags(secondBare)).not.toContain('counting-ratchet-reseated');
    expectRefusalLeavesGameplayAlone(
      secondBare,
      start,
      readSave(game, storage).dto.state,
    );

    const pry = game.submit('use slip tooth on ratchet');
    expect(changedFlags(pry)).toContain('slip-tooth-pried');

    const seated = game.submit('use ratchet');
    expect(changedFlags(seated)).toContain('counting-ratchet-reseated');
    expect(changedFlags(seated)).toContain('weft-counted');
    expect(seated).toContainEqual({
      type: 'puzzle-solved',
      puzzleId: RATCHET_PUZZLE_ID,
    });
    expect(positiveScores(seated)).toHaveLength(1);
    expect(game.getViewData().score).toBe(1);

    const repeat = game.submit('use ratchet');
    expect(messageTexts(repeat).join(' ')).not.toContain('seats true');
    expect(positiveScores(repeat)).toHaveLength(0);
    expect(
      repeat.filter(
        (event) =>
          event.type === 'puzzle-solved' &&
          event.puzzleId === RATCHET_PUZZLE_ID,
      ),
    ).toHaveLength(0);
    expect(game.getViewData().score).toBe(1);
  });

  it('W7PM-03: reasonable put phrases keep one room owner and drop no item', () => {
    const phrases = [
      'put shed plate in diamond slot',
      'put shed plate on plate frame',
      'put shed plate in plate frame',
      'put diamond plate in frame',
    ];
    for (const raw of phrases) {
      const { game, storage } = platesFixture();
      const batch = game.submit(raw);
      expect(changedFlags(batch), raw).toContain('shed-plate-returned');
      expect(messageTexts(batch), raw).not.toContain('You put it down.');
      expect(
        ownersOf(readSave(game, storage).dto.state, SHED_PLATE_ID),
        raw,
      ).toEqual(['room-colour-court']);
    }
  });

  it('W7PM-03: the targeted use phrase seats the plate without transferring it', () => {
    const { game, storage } = platesFixture();
    const batch = game.submit('use shed plate on plate frame');
    expect(changedFlags(batch)).toContain('shed-plate-returned');
    expect(messageTexts(batch)).not.toContain('You put it down.');
    expect(
      batch.filter(
        (event) =>
          event.type === 'item-moved' && event.itemId === SHED_PLATE_ID,
      ),
    ).toEqual([]);
    expect(ownersOf(readSave(game, storage).dto.state, SHED_PLATE_ID)).toEqual([
      'player',
    ]);
  });

  it('W7PM-04: showing or giving a needed plate keeps both plates in hand', () => {
    for (const raw of [
      'show shed opener shed plate',
      'give shed opener else plate',
    ]) {
      const { game, storage } = platesFixture();
      const batch = game.submit(raw);
      const after = readSave(game, storage).dto.state;
      expect(
        batch.filter((event) => event.type === 'item-moved'),
        raw,
      ).toEqual([]);
      expect(after.player.inventory, raw).toContain(SHED_PLATE_ID);
      expect(after.player.inventory, raw).toContain(ELSE_PLATE_ID);
      expect(ownersOf(after, SHED_PLATE_ID), raw).toEqual(['player']);
      expect(ownersOf(after, ELSE_PLATE_ID), raw).toEqual(['player']);
      expect(changedFlags(batch), raw).toEqual([]);
    }

    const { game, storage } = authoredGame({
      state: authoredState({
        roomId: 'room-colour-court',
        heldItems: [SELECTION_CARD_ID],
        progress: [patternMillProgress()],
      }),
    });
    const handover = game.submit('give shed opener selection card');
    expect(handover).toContainEqual({
      type: 'item-moved',
      itemId: SELECTION_CARD_ID,
      fromOwnerId: 'player',
      toOwnerId: SHED_OPENER_ID,
    });
    expect(readSave(game, storage).dto.state.player.inventory).not.toContain(
      SELECTION_CARD_ID,
    );
  });

  it('W7PM-05: section lights report their state in the Warp Walk', () => {
    const repairFlags = {
      'threading-ordered': true,
      'colours-lifted': true,
      'weft-counted': true,
      'condition-plate-set': true,
      'rogue-thread-filed': true,
    };
    for (const raw of ['examine section lights', 'examine lights']) {
      const dark = authoredGame({
        state: authoredState({
          roomId: 'room-warp-walk',
          progress: [patternMillProgress()],
        }),
      });
      const darkBatch = dark.game.submit(raw);
      expect(messageTexts(darkBatch), raw).toHaveLength(1);
      expect(
        messageTexts(darkBatch)[0]?.toLowerCase().replaceAll(/\s+/gu, ' '),
        raw,
      ).toContain('all four are dark');
      expect(changedFlags(darkBatch), raw).toEqual([]);
      expect(positiveScores(darkBatch), raw).toHaveLength(0);
      expect(dark.game.getViewData().score, raw).toBe(0);

      const lit = authoredGame({
        state: authoredState({
          roomId: 'room-warp-walk',
          flags: repairFlags,
          progress: [patternMillProgress()],
        }),
      });
      const litBatch = lit.game.submit(raw);
      expect(messageTexts(litBatch), raw).toHaveLength(1);
      const litText = messageTexts(litBatch)[0]?.toLowerCase() ?? '';
      expect(litText, raw).not.toContain('all four are dark');
      for (const label of ['order', 'colours', 'counts', 'end']) {
        expect(litText, `${raw} must name ${label}`).toContain(label);
      }
      expect(litText, raw).toContain('second wick');
      expect(changedFlags(litBatch), raw).toEqual([]);
      expect(positiveScores(litBatch), raw).toHaveLength(0);
      expect(lit.game.getViewData().score, raw).toBe(0);
    }
  });

  it('W7PM-07: the item first give form files the sequence card once', () => {
    for (const raw of [
      'give sequence card to dresser',
      'give dresser sequence card',
    ]) {
      const { game, storage } = dresserFixture();
      const batch = game.submit(raw);
      const moved = batch.filter(
        (event) =>
          event.type === 'item-moved' && event.itemId === SEQUENCE_CARD_ID,
      );
      expect(moved, raw).toHaveLength(1);
      expect(moved[0], raw).toMatchObject({
        fromOwnerId: 'player',
        toOwnerId: WARP_DRESSER_ID,
      });
      expect(
        readSave(game, storage).dto.state.player.inventory,
        raw,
      ).not.toContain(SEQUENCE_CARD_ID);
    }
  });

  it('W7C-20: the pick trolley use line carries no dash or semicolon', () => {
    const { game } = authoredGame({
      state: authoredState({
        roomId: 'room-colour-court',
        progress: [patternMillProgress()],
      }),
    });

    const batch = game.submit('use pick trolley');
    const emitted = messageTexts(batch);

    expect(emitted).toEqual([TRAY_LINE]);
    expect(changedFlags(batch)).toContain('tray-routed-by-condition');
    expect(
      emitted.join(' '),
      'the emitted pick trolley line must carry no dash or semicolon',
    ).not.toMatch(/[;\u{2013}\u{2014}]/u);
  });
});
