// Turn accounting and browser-facing authored producer acceptance for ITEM-USE-11
// and E2E-3. Every collaborator is injected; no browser or real storage is used.
// The accepted Relay Tower set has nine puzzles; the retired SHOW beats are
// represented by accepted give handoffs from the Zone A cards.
import { describe, expect, it } from 'vitest';
import type { GameEvent } from '../../src/core/events/GameEvent';
import {
  authoredGame,
  changedFlags,
  gameplaySnapshot,
  producerState,
  readSave,
} from '../fixtures/authored';
import { makePutFixture } from '../fixtures/parser';

const WARP_DRESSER_ID = 'npc-the-warp-dresser';

interface ProducerAcceptanceCase {
  readonly raw: string;
  readonly roomId: string;
  readonly heldItems: readonly string[];
  readonly flag: string;
  readonly puzzleId?: string;
  readonly extraFlags?: Readonly<Record<string, boolean>>;
}

const EXPECTED_FLAGS: readonly string[] = [
  'type-sorted',
  'counting-done',
  'glyphs-verified',
  'mosaic-framed',
  'wave-sampled',
  'capacity-sealed',
  'archive-packed',
  'card-sequence-given',
  'marks-done',
  'signals-done',
];

const PRODUCER_CASES: readonly ProducerAcceptanceCase[] = [
  {
    raw: 'use type legend on bin rack',
    roomId: 'room-relay-hall',
    heldItems: ['item-type-legend'],
    flag: 'type-sorted',
    puzzleId: 'puzzle-bin-the-values',
    extraFlags: { 'boolean-bit-linked': true },
  },
  {
    raw: 'use carry token on carry lamp',
    roomId: 'room-counting-deck',
    heldItems: ['item-carry-token'],
    flag: 'counting-done',
    puzzleId: 'puzzle-tally-the-carries',
    extraFlags: { 'integer-binary-linked': true },
  },
  {
    raw: 'use stamp pad on glyph tile',
    roomId: 'room-mark-racks',
    heldItems: ['item-stamp-pad', 'item-glyph-tile'],
    flag: 'glyphs-verified',
    puzzleId: 'puzzle-verify-the-glyphs',
    extraFlags: { 'character-code-binary': true },
  },
  {
    raw: 'use glyph tile on mosaic frame',
    roomId: 'room-mark-racks',
    heldItems: ['item-glyph-tile'],
    flag: 'mosaic-framed',
    puzzleId: 'puzzle-frame-the-mosaic',
    extraFlags: { 'pixel-colour-binary': true },
  },
  {
    raw: 'use stamp pad on glyph tile',
    roomId: 'room-mark-racks',
    heldItems: ['item-stamp-pad', 'item-glyph-tile'],
    flag: 'glyphs-verified',
    puzzleId: 'puzzle-file-the-marks',
    extraFlags: { 'mosaic-framed': true, 'pixel-colour-binary': true },
  },
  {
    raw: 'use tone wedge on sound bench',
    roomId: 'room-signal-vault',
    heldItems: ['item-tone-wedge'],
    flag: 'wave-sampled',
    puzzleId: 'puzzle-sample-the-wave',
    extraFlags: { 'bit-depth-sound-image': true },
  },
  {
    raw: 'use capacity rule on capacity ladder',
    roomId: 'room-signal-vault',
    heldItems: ['item-capacity-rule'],
    flag: 'capacity-sealed',
    puzzleId: 'puzzle-climb-the-ladder',
    extraFlags: { 'storage-units-image': true },
  },
  {
    raw: 'use tone wedge on sound bench',
    roomId: 'room-signal-vault',
    heldItems: ['item-tone-wedge'],
    flag: 'wave-sampled',
    puzzleId: 'puzzle-sign-the-signals',
    extraFlags: { 'capacity-sealed': true },
  },
  {
    raw: 'use bale cord on bale press',
    roomId: 'room-archive-loft',
    heldItems: ['item-bale-cord'],
    flag: 'archive-packed',
    puzzleId: 'puzzle-bale-the-archive',
    extraFlags: { 'ratio-size-units': true },
  },
];

const EXPECTED_PUZZLES: readonly string[] = [
  'puzzle-bin-the-values',
  'puzzle-tally-the-carries',
  'puzzle-verify-the-glyphs',
  'puzzle-frame-the-mosaic',
  'puzzle-file-the-marks',
  'puzzle-sample-the-wave',
  'puzzle-climb-the-ladder',
  'puzzle-sign-the-signals',
  'puzzle-bale-the-archive',
];

function hasStateChange(batch: readonly GameEvent[]): boolean {
  return batch.some((event) => event.type !== 'message');
}

function observeProducer(testCase: ProducerAcceptanceCase) {
  const fixture = authoredGame({
    state: producerState(testCase.roomId, testCase.heldItems, {
      ...(testCase.puzzleId && { targetPuzzleId: testCase.puzzleId }),
      ...(testCase.extraFlags && { extraFlags: testCase.extraFlags }),
    }),
  });
  const batch = fixture.game.submit(testCase.raw);
  const failures: string[] = [];
  if (!changedFlags(batch).includes(testCase.flag)) {
    failures.push(`${testCase.raw} did not set ${testCase.flag}`);
  }
  return { batch, failures };
}

function observeGive() {
  const fixture = authoredGame({
    state: producerState(
      'room-threading-order',
      ['item-pattern-card-sequence'],
      {
        targetPuzzleId: 'puzzle-dress-the-warp',
      },
    ),
  });
  const batch = fixture.game.submit('give warp dresser sequence card');
  const failures: string[] = [];
  if (!changedFlags(batch).includes('card-sequence-given')) {
    failures.push('give did not set card-sequence-given');
  }
  const moves = batch.filter((event) => event.type === 'item-moved');
  if (
    moves.length !== 1 ||
    moves[0]?.fromOwnerId !== 'player' ||
    moves[0]?.toOwnerId !== WARP_DRESSER_ID
  ) {
    failures.push(
      'give did not transfer the sequence card once to the dresser',
    );
  }
  return { batch, failures };
}

function solvedPuzzles(batch: readonly GameEvent[]): string[] {
  return batch.flatMap((event) =>
    event.type === 'puzzle-solved' ? [event.puzzleId] : [],
  );
}

describe('authored item-command turns', () => {
  it('ITEM-USE-11: USE, PUT and GIVE advance exactly one turn and blocked attempts emit friendly text with gameplay state unchanged', () => {
    const validUse = authoredGame({
      state: producerState('room-switch-gallery', ['item-clock-key']),
    });
    const useBefore = readSave(validUse.game, validUse.storage).dto.state;
    validUse.bus.batches.length = 0;
    const useBatch = validUse.game.submit('use clock key on operating lever');
    expect(validUse.game.getViewData().turn).toBe(useBefore.turn + 1);
    expect(changedFlags(useBatch)).toContain('master-set');
    expect(validUse.bus.batches).toEqual([useBatch]);

    const putData = makePutFixture();
    const validPut = authoredGame({
      bundle: putData.bundle,
      state: putData.state,
    });
    const putBefore = readSave(validPut.game, validPut.storage).dto.state;
    validPut.bus.batches.length = 0;
    const putBatch = validPut.game.submit('put brass key in chest');
    expect(validPut.game.getViewData().turn).toBe(putBefore.turn + 1);
    expect(
      putBatch.filter((event) => event.type === 'item-moved'),
    ).toHaveLength(1);
    expect(validPut.bus.batches).toEqual([putBatch]);

    const validGive = authoredGame({
      state: producerState('room-threading-order', [
        'item-pattern-card-sequence',
      ]),
    });
    const giveBefore = readSave(validGive.game, validGive.storage).dto.state;
    validGive.bus.batches.length = 0;
    const giveBatch = validGive.game.submit('give warp dresser sequence card');
    expect(validGive.game.getViewData().turn).toBe(giveBefore.turn + 1);
    expect(giveBatch).toContainEqual({
      type: 'item-moved',
      itemId: 'item-pattern-card-sequence',
      fromOwnerId: 'player',
      toOwnerId: WARP_DRESSER_ID,
    });
    expect(validGive.bus.batches).toEqual([giveBatch]);

    for (const testCase of [
      {
        raw: 'use moonstone on belt',
        state: producerState('room-switch-gallery', ['item-clock-key']),
        forbiddenMessage: "I don't understand that.",
      },
      {
        raw: 'use comic sans cartridge on operating lever',
        state: producerState('room-switch-gallery', [
          'item-comic-sans-cartridge',
        ]),
      },
    ]) {
      const fixture = authoredGame({ state: testCase.state });
      const before = readSave(fixture.game, fixture.storage).dto.state;
      fixture.bus.batches.length = 0;
      const batch = fixture.game.submit(testCase.raw);
      const after = readSave(fixture.game, fixture.storage).dto.state;
      expect(fixture.game.getViewData().turn).toBe(before.turn + 1);
      expect(hasStateChange(batch)).toBe(false);
      expect(
        batch.some(
          (event) => event.type === 'message' && event.text.trim() !== '',
        ),
      ).toBe(true);
      if (testCase.forbiddenMessage !== undefined) {
        expect(batch).toHaveLength(1);
        expect(batch[0]?.type).toBe('message');
        if (batch[0]?.type === 'message') {
          expect(batch[0].text.trim()).not.toBe('');
          expect(batch[0].text).not.toContain(testCase.forbiddenMessage);
        }
      }
      expect(gameplaySnapshot(after)).toBe(gameplaySnapshot(before));
      expect(fixture.bus.batches).toEqual([batch]);
    }
  });
});

describe('authored producer acceptance', () => {
  it('E2E-3: the accepted USE and handoff commands set all producer flags and emit all nine Relay Tower puzzle completions', () => {
    const observations = PRODUCER_CASES.map((testCase) =>
      observeProducer(testCase),
    );
    const give = observeGive();
    const batches = [...observations.map((entry) => entry.batch), give.batch];
    const failures = [
      ...observations.flatMap((entry) => entry.failures),
      ...give.failures,
    ];
    expect(failures).toEqual([]);
    expect(new Set(batches.flatMap((batch) => changedFlags(batch)))).toEqual(
      new Set(EXPECTED_FLAGS),
    );
    expect(new Set(batches.flatMap((batch) => solvedPuzzles(batch)))).toEqual(
      new Set(EXPECTED_PUZZLES),
    );
  });
});
