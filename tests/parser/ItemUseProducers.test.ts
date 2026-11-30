// USE/PUT/SHOW producer contracts from walkthrough.md §2/§3/§4,
// application-and-ui.md §5/§9 and shared-rules.md §5. Handlers and systems are
// observed through effects and events; no producer representation is prescribed.
// The accepted Relay Tower cards own the targeted uses and the accepted Zone A
// cards own the handoff producers that replaced the retired SHOW beats.
import { describe, expect, it } from 'vitest';
import type { Command } from '../../src/core/commands/Command';
import { getCommandHandler } from '../../src/core/commands/verbs/index';
import type { Effect } from '../../src/core/effects/Effect';
import type { GameEvent } from '../../src/core/events/GameEvent';
import type { GameState } from '../../src/core/GameState';
import {
  authoredBundle,
  authoredGame,
  changedFlags,
  eventTypes,
  gameplaySnapshot,
  producerState,
  readSave,
} from '../fixtures/authored';
import {
  CHEST_ID,
  KEY_A,
  makePutFixture,
  makeTurnContext,
} from '../fixtures/parser';

const ENGINEER_ID = 'npc-relay-engineer';
const WARP_DRESSER_ID = 'npc-the-warp-dresser';
const SHED_OPENER_ID = 'npc-the-shed-opener';
const WEFT_TALLY_ID = 'npc-the-weft-tally';
const SELVEDGE_WARDEN_ID = 'npc-the-selvedge-warden';

interface ProducerCase {
  readonly raw: string;
  readonly roomId: string;
  readonly heldItems: readonly string[];
  readonly flag: string;
  readonly puzzleId?: string;
  readonly topicId?: string;
  readonly extraFlags?: Readonly<Record<string, boolean>>;
}

function expectProducer(
  batch: readonly GameEvent[],
  flag: string,
  puzzleId?: string,
  topicId?: string,
): void {
  expect(changedFlags(batch)).toContain(flag);
  if (puzzleId !== undefined) {
    const activated = eventTypes(batch).indexOf('puzzle-activated');
    const solved = eventTypes(batch).indexOf('puzzle-solved');
    expect(activated).toBeGreaterThanOrEqual(0);
    expect(solved).toBeGreaterThan(activated);
    expect(batch).toContainEqual({ type: 'puzzle-solved', puzzleId });
  }
  if (topicId !== undefined) {
    expect(batch).toContainEqual({ type: 'topic-completed', topicId });
  }
}

function submitCase(testCase: ProducerCase) {
  const state = producerState(testCase.roomId, testCase.heldItems, {
    ...(testCase.puzzleId && { targetPuzzleId: testCase.puzzleId }),
    ...(testCase.extraFlags && { extraFlags: testCase.extraFlags }),
  });
  const { game, bus } = authoredGame({ state });
  const batch = game.submit(testCase.raw);
  expect(bus.batches).toEqual([batch]);
  return { batch, game, state };
}

function itemOwners(state: GameState, itemId: string): string[] {
  return [
    ...(state.player.inventory.includes(itemId) ? ['player'] : []),
    ...Object.entries(state.rooms)
      .filter(([, room]) => room.inventory.includes(itemId))
      .map(([roomId]) => roomId),
    ...Object.entries(state.npcs)
      .filter(([, npc]) => npc.inventory.includes(itemId))
      .map(([actorId]) => actorId),
  ];
}

describe('authored item-use command resolution', () => {
  it('ITEM-USE-01: USE, PUT and SHOW resolve canonical command shapes and unknown phrases leave gameplay state unchanged', async () => {
    const commands: Command[] = [];
    const dispatch = (
      command: Command,
      context: ReturnType<typeof makeTurnContext>,
    ): readonly Effect[] => {
      commands.push(command);
      return getCommandHandler(command)?.(command, context) ?? [];
    };
    const useState = producerState('room-switch-gallery', ['item-clock-key']);
    const useFixture = authoredGame({
      state: useState,
      overrides: { dispatch },
    });
    useFixture.game.submit('use clock key on operating lever');

    const putFixtureData = makePutFixture();
    const putFixture = authoredGame({
      bundle: putFixtureData.bundle,
      state: putFixtureData.state,
      overrides: { dispatch },
    });
    putFixture.game.submit('put brass key in chest');

    const showState = producerState('room-switch-gallery', ['item-clock-key']);
    const showFixture = authoredGame({
      state: showState,
      overrides: { dispatch },
    });
    showFixture.game.submit('show engineer winding key');

    expect(commands).toEqual([
      {
        kind: 'use',
        itemId: 'item-clock-key',
        targetId: 'item-master-switch-lever',
      },
      { kind: 'put', itemId: KEY_A, targetId: CHEST_ID },
      { kind: 'show', actorId: ENGINEER_ID, itemId: 'item-clock-key' },
    ]);

    const handler = getCommandHandler(commands[0]!);
    expect(handler).toBeTypeOf('function');
    if (handler !== undefined) {
      const before = gameplaySnapshot(useState.toDto());
      const effects = handler(
        commands[0]!,
        makeTurnContext({ state: useState, bundle: authoredBundle }),
      );
      expect(effects.length).toBeGreaterThan(0);
      expect(gameplaySnapshot(useState.toDto())).toBe(before);
    }

    const unknownState = producerState('room-switch-gallery', [
      'item-clock-key',
    ]);
    const unknownFixture = authoredGame({ state: unknownState });
    const before = readSave(unknownFixture.game, unknownFixture.storage).dto
      .state;
    const unknownBatch = unknownFixture.game.submit('use moonstone on belt');
    const after = readSave(unknownFixture.game, unknownFixture.storage).dto
      .state;
    expect(unknownBatch).toHaveLength(1);
    expect(unknownBatch[0]?.type).toBe('message');
    const unknownText =
      unknownBatch[0]?.type === 'message' ? unknownBatch[0].text : '';
    expect(unknownText.trim()).not.toBe('');
    expect(unknownText).not.toContain("I don't understand that.");
    expect(gameplaySnapshot(after)).toBe(gameplaySnapshot(before));
    expect(unknownFixture.game.getViewData().turn).toBe(before.turn + 1);
  });
});

describe('authored USE producers', () => {
  it('ITEM-USE-02: the clock key sets both gallery flags and the accepted conversion puzzle completes number conversion', () => {
    const { batch } = submitCase({
      raw: 'use clock key on operating lever',
      roomId: 'room-switch-gallery',
      heldItems: ['item-clock-key'],
      flag: 'master-set',
    });
    expect(changedFlags(batch)).toEqual(['master-set', 'gallery-cooled']);
    expectProducer(batch, 'master-set');

    const conversion = submitCase({
      raw: 'use carry token on carry lamp',
      roomId: 'room-counting-deck',
      heldItems: ['item-carry-token'],
      flag: 'counting-done',
      puzzleId: 'puzzle-tally-the-carries',
      topicId: 'number-conversion',
      extraFlags: { 'integer-binary-linked': true },
    });
    expectProducer(
      conversion.batch,
      'counting-done',
      'puzzle-tally-the-carries',
      'number-conversion',
    );
  });

  it('ITEM-USE-03: the four switch gallery, hall and deck uses set their flags without handler state writes', () => {
    const cases: readonly ProducerCase[] = [
      {
        raw: 'use boolean type tag on training bit switch',
        roomId: 'room-switch-gallery',
        heldItems: ['item-boolean-type-tag'],
        flag: 'boolean-bit-linked',
      },
      {
        raw: 'use type legend on bin rack',
        roomId: 'room-relay-hall',
        heldItems: ['item-type-legend'],
        flag: 'type-sorted',
        puzzleId: 'puzzle-bin-the-values',
        topicId: 'data-types',
        extraFlags: { 'boolean-bit-linked': true },
      },
      {
        raw: 'use integer type tag on bin rack',
        roomId: 'room-relay-hall',
        heldItems: ['item-integer-type-tag'],
        flag: 'integer-binary-linked',
        puzzleId: 'puzzle-tally-the-carries',
        topicId: 'number-conversion',
        extraFlags: { 'counting-done': true },
      },
      {
        raw: 'use carry token on carry lamp',
        roomId: 'room-counting-deck',
        heldItems: ['item-carry-token'],
        flag: 'counting-done',
      },
    ];
    for (const testCase of cases) {
      const { batch } = submitCase(testCase);
      expectProducer(batch, testCase.flag, testCase.puzzleId, testCase.topicId);
    }
  });

  it('ITEM-USE-04: the stamp pad sets glyphs-verified before the verification puzzle is solved', () => {
    const { batch } = submitCase({
      raw: 'use stamp pad on glyph tile',
      roomId: 'room-mark-racks',
      heldItems: ['item-stamp-pad', 'item-glyph-tile'],
      flag: 'glyphs-verified',
      puzzleId: 'puzzle-verify-the-glyphs',
      topicId: 'character-representation',
      extraFlags: { 'character-code-binary': true },
    });
    const types = eventTypes(batch);
    expect(types).toContain('flag-changed');
    expect(types).toContain('puzzle-solved');
    expect(types.indexOf('flag-changed')).toBeLessThan(
      types.indexOf('puzzle-solved'),
    );
    expectProducer(batch, 'glyphs-verified', 'puzzle-verify-the-glyphs');
  });

  it('ITEM-USE-05: the glyph tile and colour chip set their mosaic flags by action rather than possession', () => {
    for (const testCase of [
      {
        raw: 'use glyph tile on mosaic frame',
        roomId: 'room-mark-racks',
        heldItems: ['item-glyph-tile'],
        flag: 'mosaic-framed',
        extraFlags: { 'pixel-colour-binary': true },
      },
      {
        raw: 'use colour code chip on tally rod',
        roomId: 'room-counting-deck',
        heldItems: ['item-colour-code-chip'],
        flag: 'pixel-colour-binary',
        extraFlags: { 'mosaic-framed': true },
      },
    ] as const) {
      const { batch, game } = submitCase({
        raw: testCase.raw,
        roomId: testCase.roomId,
        heldItems: testCase.heldItems,
        flag: testCase.flag,
        puzzleId: 'puzzle-frame-the-mosaic',
        topicId: 'graphics-representation',
        extraFlags: testCase.extraFlags,
      });
      expectProducer(
        batch,
        testCase.flag,
        'puzzle-frame-the-mosaic',
        'graphics-representation',
      );
      expect(game.getViewData().turn).toBe(1);
    }

    const possessionOnly = producerState(
      'room-mark-racks',
      ['item-glyph-tile'],
      { targetPuzzleId: 'puzzle-frame-the-mosaic' },
    );
    const { game } = authoredGame({ state: possessionOnly });
    expect(game.submit('look')).not.toContainEqual({
      type: 'puzzle-solved',
      puzzleId: 'puzzle-frame-the-mosaic',
    });
  });

  it('ITEM-USE-06: the tone wedge and capacity rule set their flags for their chain puzzles', () => {
    for (const testCase of [
      {
        raw: 'use tone wedge on sound bench',
        heldItems: ['item-tone-wedge'],
        flag: 'wave-sampled',
        puzzleId: 'puzzle-sample-the-wave',
        extraFlags: { 'bit-depth-sound-image': true },
      },
      {
        raw: 'use capacity rule on capacity ladder',
        heldItems: ['item-capacity-rule'],
        flag: 'capacity-sealed',
        puzzleId: 'puzzle-climb-the-ladder',
        extraFlags: { 'storage-units-image': true },
      },
    ] as const) {
      const { batch } = submitCase({
        raw: testCase.raw,
        roomId: 'room-signal-vault',
        heldItems: testCase.heldItems,
        flag: testCase.flag,
        puzzleId: testCase.puzzleId,
        extraFlags: testCase.extraFlags,
      });
      expectProducer(batch, testCase.flag, testCase.puzzleId);
      expect(batch).not.toContainEqual({
        type: 'flag-changed',
        flag: 'sound-sampled',
        value: true,
      });
    }
  });

  it('ITEM-USE-07: the bale cord and ratio measure set both compression flags for the shared bale puzzle', () => {
    for (const testCase of [
      {
        raw: 'use bale cord on bale press',
        roomId: 'room-archive-loft',
        heldItems: ['item-bale-cord'],
        flag: 'archive-packed',
        extraFlags: { 'ratio-size-units': true },
      },
      {
        raw: 'use ratio measure on capacity ladder',
        roomId: 'room-signal-vault',
        heldItems: ['item-ratio-measure'],
        flag: 'ratio-size-units',
        extraFlags: { 'archive-packed': true },
      },
    ] as const) {
      const { batch } = submitCase({
        raw: testCase.raw,
        roomId: testCase.roomId,
        heldItems: testCase.heldItems,
        flag: testCase.flag,
        puzzleId: 'puzzle-bale-the-archive',
        topicId: 'data-compression',
        extraFlags: testCase.extraFlags,
      });
      expectProducer(
        batch,
        testCase.flag,
        'puzzle-bale-the-archive',
        'data-compression',
      );
    }
  });
});

describe('authored PUT and SHOW producers', () => {
  it('ITEM-USE-08: the type legend sets type-sorted and the accepted give handoff moves its card once', () => {
    const legend = authoredBundle.items.all.find((item) =>
      item.name.toLowerCase().includes('type legend'),
    );
    if (legend === undefined) {
      throw new Error(
        'The authored type legend from walkthrough.md §2 step 5 is missing.',
      );
    }
    const { batch, game, state } = submitCase({
      raw: 'use type legend on bin rack',
      roomId: 'room-relay-hall',
      heldItems: [legend.id],
      flag: 'type-sorted',
      puzzleId: 'puzzle-bin-the-values',
      topicId: 'data-types',
      extraFlags: { 'boolean-bit-linked': true },
    });
    expectProducer(batch, 'type-sorted', 'puzzle-bin-the-values', 'data-types');
    expect(itemOwners(state, legend.id)).toEqual(['player']);
    expect(game.getViewData().turn).toBe(1);

    const handoff = submitCase({
      raw: 'give warp dresser sequence card',
      roomId: 'room-threading-order',
      heldItems: ['item-pattern-card-sequence'],
      flag: 'card-sequence-given',
      puzzleId: 'puzzle-dress-the-warp',
      extraFlags: { 'dressing-re-ordered': true },
    });
    expectProducer(
      handoff.batch,
      'card-sequence-given',
      'puzzle-dress-the-warp',
    );
    const moves = handoff.batch.filter((event) => event.type === 'item-moved');
    expect(moves).toEqual([
      {
        type: 'item-moved',
        itemId: 'item-pattern-card-sequence',
        fromOwnerId: 'player',
        toOwnerId: WARP_DRESSER_ID,
      },
    ]);
    expect(itemOwners(handoff.state, 'item-pattern-card-sequence')).toEqual([
      WARP_DRESSER_ID,
    ]);
  });

  it('ITEM-USE-09: each accepted give handoff sets its leaf flag and transfers the card exactly once', () => {
    const cases: readonly {
      readonly actorId: string;
      readonly raw: string;
      readonly roomId: string;
      readonly itemId: string;
      readonly flag: string;
      readonly puzzleId: string;
      readonly extraFlags: Readonly<Record<string, boolean>>;
    }[] = [
      {
        actorId: SHED_OPENER_ID,
        raw: 'give shed opener selection card',
        roomId: 'room-colour-court',
        itemId: 'item-pattern-card-selection',
        flag: 'card-selection-given',
        puzzleId: 'puzzle-lift-the-shed',
        extraFlags: {
          'shed-plate-returned': true,
          'else-plate-restored': true,
          'tray-routed-by-condition': true,
        },
      },
      {
        actorId: WEFT_TALLY_ID,
        raw: 'give weft tally count card',
        roomId: 'room-weft-counter',
        itemId: 'item-pattern-card-count-iteration',
        flag: 'card-count-given',
        puzzleId: 'puzzle-seat-the-ratchet',
        extraFlags: {
          'slip-tooth-pried': true,
          'counting-ratchet-reseated': true,
          'pass-count-predicted': true,
        },
      },
      {
        actorId: SELVEDGE_WARDEN_ID,
        raw: 'give selvedge warden condition card',
        roomId: 'room-endless-selvedge',
        itemId: 'item-pattern-card-condition-iteration',
        flag: 'card-condition-given',
        puzzleId: 'puzzle-file-the-rogue-thread',
        extraFlags: { 'rogue-thread-in-drawer': true },
      },
    ];
    for (const testCase of cases) {
      const { batch, state } = submitCase({
        raw: testCase.raw,
        roomId: testCase.roomId,
        heldItems: [testCase.itemId],
        flag: testCase.flag,
        puzzleId: testCase.puzzleId,
        extraFlags: testCase.extraFlags,
      });
      expectProducer(batch, testCase.flag, testCase.puzzleId);
      const moves = batch.filter((event) => event.type === 'item-moved');
      expect(moves).toEqual([
        {
          type: 'item-moved',
          itemId: testCase.itemId,
          fromOwnerId: 'player',
          toOwnerId: testCase.actorId,
        },
      ]);
      expect(itemOwners(state, testCase.itemId)).toEqual([testCase.actorId]);
    }
  });
});
