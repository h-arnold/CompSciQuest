// RT-07: a completed `use` and a second `take` must still give new information
// (areas.md N5) without replaying stale success text or rewriting state. The
// reaction rules in shared-rules.md own the "new information each command"
// contract; item owners, flags and score stay unchanged on a repeat. Copy for
// the original success line is derived from the authored card, never pinned
// here, and no exact wording is required for the new acknowledgement.
import { describe, expect, it } from 'vitest';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { Effect } from '../../src/core/effects/Effect';
import type { GameEvent } from '../../src/core/events/GameEvent';
import {
  authoredBundle,
  authoredGame,
  authoredState,
  changedFlags,
  gameplaySnapshot,
  messageTexts,
  producerState,
  readSave,
} from '../fixtures/authored';
import {
  catalogueOf,
  makeBundle,
  makeRuntimeState,
  makeStateDto,
} from '../fixtures/persistence';
import { scopedAliases } from '../fixtures/aliases';

const COUNTING_DONE = 'counting-done';
const DECK = 'room-counting-deck';
const TOKEN = 'item-carry-token';
const LAMP = 'item-carry-lamp';
const DOCK = 'room-relay-dock';

// flag-changed, score-changed and item-moved are the observable forms of a
// flag, score or transfer effect respectively (shared-rules.md §5).
const STATE_CHANGE_TYPES: ReadonlySet<string> = new Set([
  'flag-changed',
  'score-changed',
  'item-moved',
]);

function stateChangeTypes(events: readonly GameEvent[]): string[] {
  return events
    .filter((event) => STATE_CHANGE_TYPES.has(event.type))
    .map((event) => event.type);
}

function authoredSuccessText(
  itemId: string,
  targetId: string,
  roomId: string,
): string {
  const item = authoredBundle.items.getById(itemId);
  const row = item?.targetedUses?.find(
    (entry) => entry.roomId === roomId && entry.targetId === targetId,
  );
  const message = row?.effects.find(
    (effect): effect is Extract<Effect, { readonly kind: 'message' }> =>
      effect.kind === 'message',
  );
  if (message === undefined) {
    throw new Error(`'${itemId}' must carry authored success message copy.`);
  }
  return message.text;
}

describe('repeated interaction feedback (RT-07)', () => {
  it('RT-07: repeating a completed use gives new information without replaying the success line or changing state', () => {
    const successText = authoredSuccessText(TOKEN, LAMP, DECK);
    const fixture = authoredGame({
      state: producerState(DECK, [TOKEN], {
        targetPuzzleId: 'puzzle-tally-the-carries',
        extraFlags: { 'integer-binary-linked': true },
      }),
    });

    // Fixture guard: the first use really completes and speaks the authored line.
    const first = fixture.game.submit('use carry token on carry lamp');
    expect(messageTexts(first)).toContain(successText);
    expect(changedFlags(first)).toContain(COUNTING_DONE);
    const settled = gameplaySnapshot(
      readSave(fixture.game, fixture.storage).dto.state,
    );

    fixture.bus.batches.length = 0;
    const repeat = fixture.game.submit('use carry token on carry lamp');

    expect(messageTexts(repeat).length).toBeGreaterThan(0);
    expect(messageTexts(repeat)).not.toContain(successText);
    expect(stateChangeTypes(repeat)).toEqual([]);
    expect(
      gameplaySnapshot(readSave(fixture.game, fixture.storage).dto.state),
    ).toBe(settled);
  });

  it('RT-07: taking an already held item a second time does not replay "Taken."', () => {
    const fixture = authoredGame({
      state: authoredState({ roomId: DOCK }),
    });

    // Fixture guard: the first take moves the winding key into the inventory.
    const first = fixture.game.submit('take clock key');
    expect(messageTexts(first)).toContain('Taken.');
    const settled = gameplaySnapshot(
      readSave(fixture.game, fixture.storage).dto.state,
    );

    fixture.bus.batches.length = 0;
    const second = fixture.game.submit('take clock key');

    expect(messageTexts(second).length).toBeGreaterThan(0);
    expect(messageTexts(second)).not.toContain('Taken.');
    expect(stateChangeTypes(second)).toEqual([]);
    expect(
      gameplaySnapshot(readSave(fixture.game, fixture.storage).dto.state),
    ).toBe(settled);
  });

  it('W7C-21: a repeated targeted use joins its clauses with full stops, not semicolons', () => {
    const fixture = authoredGame({
      state: producerState(DECK, [TOKEN], {
        targetPuzzleId: 'puzzle-tally-the-carries',
        extraFlags: { 'integer-binary-linked': true },
      }),
    });

    // Fixture guard: the first use completes and speaks the authored line.
    const first = fixture.game.submit('use carry token on carry lamp');
    expect(changedFlags(first)).toContain(COUNTING_DONE);

    const repeat = fixture.game.submit('use carry token on carry lamp');

    expect(messageTexts(repeat)).toEqual([
      'The carry token has already been used on the carry lamp. Nothing changes. Try another action or look around.',
    ]);
  });
});

const BOOLE_STUDY = 'room-boole-study';
const CANDLE_00 = 'item-candle-00';
const CANDLE_00_LIT = 'candle-00-lit';
const SPILL = 'item-spill';
const SNUFFER = 'item-snuffer';

const STUB_START = 'room-stub-start';
const TAPER = 'item-quiet-taper';
const TAPER_LAMP = 'lamp';
const TAPER_TEXT = 'The taper passes over the lamp and nothing catches.';

function candleFlagValues(events: readonly GameEvent[]): boolean[] {
  return events.flatMap((event) =>
    event.type === 'flag-changed' && event.flag === CANDLE_00_LIT
      ? [event.value]
      : [],
  );
}

function booleStudyGame(heldItems: readonly string[]) {
  return authoredGame({
    state: authoredState({ roomId: BOOLE_STUDY, heldItems }),
  });
}

// A minimal bundle whose only targeted-use row is a message, so no set-flag
// effect could ever justify a rerun.
function messageOnlyTaperGame() {
  const bundle: ContentBundle = {
    ...makeBundle(),
    items: catalogueOf([
      {
        id: TAPER,
        name: 'taper',
        aliases: scopedAliases('taper'),
        portable: true,
        description: 'A short taper, dry and unlit.',
        initialRoom: STUB_START,
        targetedUses: [
          {
            targetId: TAPER_LAMP,
            roomId: STUB_START,
            effects: [{ kind: 'message', text: TAPER_TEXT }],
          },
        ],
      },
      {
        id: TAPER_LAMP,
        name: 'lamp',
        aliases: [],
        portable: true,
        description: 'A small lamp.',
        initialRoom: STUB_START,
      },
    ]),
  };
  const state = makeRuntimeState(
    makeStateDto({
      player: {
        position: {
          worldId: 'world-stub',
          areaId: 'area-stub',
          roomId: STUB_START,
        },
        inventory: [TAPER_LAMP, TAPER],
        lives: 3,
      },
      rooms: {
        [STUB_START]: { inventory: [] },
        'room-stub-north': { inventory: [] },
      },
    }),
  );
  return authoredGame({ bundle, state });
}

describe('targeted-use repeatability (TUR-REPEAT)', () => {
  it('TUR-REPEAT-01: a spill relights a candle the snuffer cleared and speaks its success line again', () => {
    const fixture = booleStudyGame([SPILL, SNUFFER]);
    const spillText = authoredSuccessText(SPILL, CANDLE_00, BOOLE_STUDY);

    // Fixture guard: the first spill lights candle 00 and the snuffer clears it.
    const first = fixture.game.submit('use spill on candle 00');
    expect(messageTexts(first)).toContain(spillText);
    expect(candleFlagValues(first)).toEqual([true]);
    const snuff = fixture.game.submit('use snuffer on candle 00');
    expect(candleFlagValues(snuff)).toEqual([false]);

    const second = fixture.game.submit('use spill on candle 00');

    // The authored set-flag would change the state again, so the row reruns.
    expect(messageTexts(second)).toContain(spillText);
    expect(candleFlagValues(second)).toEqual([true]);
  });

  it('TUR-REPEAT-02: a no-op repeat is refused without replaying success prose or changing the persisted snapshot', () => {
    const fixture = booleStudyGame([SPILL]);
    const spillText = authoredSuccessText(SPILL, CANDLE_00, BOOLE_STUDY);

    // Fixture guard: the first spill lights candle 00, so a second would write
    // true over true.
    const first = fixture.game.submit('use spill on candle 00');
    expect(messageTexts(first)).toContain(spillText);
    expect(candleFlagValues(first)).toEqual([true]);
    const settled = gameplaySnapshot(
      readSave(fixture.game, fixture.storage).dto.state,
    );

    const repeat = fixture.game.submit('use spill on candle 00');

    expect(messageTexts(repeat).length).toBeGreaterThan(0);
    expect(messageTexts(repeat)).not.toContain(spillText);
    expect(stateChangeTypes(repeat)).toEqual([]);
    expect(
      gameplaySnapshot(readSave(fixture.game, fixture.storage).dto.state),
    ).toBe(settled);
  });

  it('TUR-REPEAT-04: snuffer after spill is allowed, a further snuffer is refused, and the spill is then allowed again', () => {
    const fixture = booleStudyGame([SPILL, SNUFFER]);
    const spillText = authoredSuccessText(SPILL, CANDLE_00, BOOLE_STUDY);
    const snufferText = authoredSuccessText(SNUFFER, CANDLE_00, BOOLE_STUDY);

    const light = fixture.game.submit('use spill on candle 00');
    expect(candleFlagValues(light)).toEqual([true]);

    // The first snuff is meaningful; the second would write false over false.
    const snuff = fixture.game.submit('use snuffer on candle 00');
    expect(messageTexts(snuff)).toContain(snufferText);
    expect(candleFlagValues(snuff)).toEqual([false]);

    const snuffAgain = fixture.game.submit('use snuffer on candle 00');
    expect(messageTexts(snuffAgain).length).toBeGreaterThan(0);
    expect(messageTexts(snuffAgain)).not.toContain(snufferText);
    expect(stateChangeTypes(snuffAgain)).toEqual([]);

    // Symmetric repeatability: the spill is meaningful again because the flag
    // is false, not because the candle flag is hard-coded true.
    const relight = fixture.game.submit('use spill on candle 00');
    expect(messageTexts(relight)).toContain(spillText);
    expect(candleFlagValues(relight)).toEqual([true]);
  });

  it('TUR-REPEAT-05: a message-only targeted use keeps the once-per-state refusal', () => {
    const fixture = messageOnlyTaperGame();

    // Fixture guard: the first use speaks the row's only effect.
    const first = fixture.game.submit('use taper on lamp');
    expect(messageTexts(first)).toContain(TAPER_TEXT);
    const settled = gameplaySnapshot(
      readSave(fixture.game, fixture.storage).dto.state,
    );

    const repeat = fixture.game.submit('use taper on lamp');

    expect(messageTexts(repeat).length).toBeGreaterThan(0);
    expect(messageTexts(repeat)).not.toContain(TAPER_TEXT);
    expect(stateChangeTypes(repeat)).toEqual([]);
    expect(
      gameplaySnapshot(readSave(fixture.game, fixture.storage).dto.state),
    ).toBe(settled);
  });
});
