// RT-07: a completed `use` and a second `take` must still give new information
// (areas.md N5) without replaying stale success text or rewriting state. The
// reaction rules in shared-rules.md own the "new information each command"
// contract; item owners, flags and score stay unchanged on a repeat. Copy for
// the original success line is derived from the authored card, never pinned
// here, and no exact wording is required for the new acknowledgement.
import { describe, expect, it } from 'vitest';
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
      'the carry token has already been used on the carry lamp. Nothing changes. Try another action or look around.',
    ]);
  });
});
