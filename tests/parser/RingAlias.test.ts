// F1 (`ring` as a USE-family alias; w7-feature32-boole PLAYTEST §1):
// the hand bell's own action text says "You ring the bell" under USE, so
// `ring`, like `turn`/`calibrate` (parser-prose-surface.md §3, P-22), must
// resolve as `use` and produce exactly the `use` outcome through the real
// parser and handlers on the authored Boole content. One canonical table
// (COMMAND_TABLE in CommandTable.ts) drives parser aliases and help text,
// so the alias must be advertised there too.
import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import type { GameEvent } from '../../src/core/events/GameEvent';
import {
  authoredBundle,
  authoredGame,
  authoredState,
  messageTexts,
} from '../fixtures/authored';
import { hasCommandToken, loadCommandTable } from '../fixtures/commandTable';
import { loadParser } from '../fixtures/parser';

const SERVANTS_HALL = 'room-servants-hall';
const BELL_ID = 'item-hand-bell';
const TOWEL_ID = 'item-tea-towel';
const MUFFLED_FLAG = 'pop-quiz-muffled';
const GENERIC_REJECTION = 'Nothing here answers to that.';

const RING_FORMS = ['ring hand bell', 'ring bell'] as const;

function servantsHallState(isMuffled: boolean) {
  return authoredState({
    roomId: SERVANTS_HALL,
    ...(isMuffled && { heldItems: [TOWEL_ID] }),
  });
}

// Drives one fresh authored game in the Servants' Hall. When muffled, the
// towel is first used on the bell through the same authoredGame submit path,
// so the bell command under test runs after the real muffling step.
function bellBatch(raw: string, isMuffled: boolean): readonly GameEvent[] {
  const state = servantsHallState(isMuffled);
  const { game } = authoredGame({ state });
  if (isMuffled) {
    game.submit('use tea towel on hand bell');
    expect(
      state.flags[MUFFLED_FLAG],
      'harness guard: the towel must muffle the bell before the ring form',
    ).toBe(true);
  }
  return game.submit(raw);
}

describe('ring is a use alias (F1)', () => {
  it('F1: ring hand bell and ring bell parse as use with their noun phrases', async () => {
    const parser = await loadParser();

    expect(await parser.parse('ring hand bell')).toEqual({
      verb: 'use',
      nounPhrases: ['hand', 'bell'],
      raw: 'ring hand bell',
    });
    expect(await parser.parse('ring bell')).toEqual({
      verb: 'use',
      nounPhrases: ['bell'],
      raw: 'ring bell',
    });
  });

  it('F1: ring forms resolve to the same use command as use hand bell and change no state', () => {
    const state = servantsHallState(false);
    const before = JSON.stringify({
      player: state.player,
      rooms: state.rooms,
      flags: state.flags,
    });
    const expected = { kind: 'use', itemId: BELL_ID };

    // Harness guard: the canonical verb resolves on the authored bell.
    expect(resolveGameCommand('use hand bell', state, authoredBundle)).toEqual(
      expected,
    );
    for (const raw of RING_FORMS) {
      expect(resolveGameCommand(raw, state, authoredBundle), raw).toEqual(
        expected,
      );
    }
    expect(
      JSON.stringify({
        player: state.player,
        rooms: state.rooms,
        flags: state.flags,
      }),
    ).toBe(before);
  });

  it('F1: ring forms in the Servants Hall produce the same outcome as use hand bell in ordinary state', () => {
    const useBatch = bellBatch('use hand bell', false);

    // Harness guard: ordinary use rings the bell, it is not a rejection.
    expect(messageTexts(useBatch)).toEqual(
      expect.arrayContaining([expect.stringContaining('You ring the bell.')]),
    );

    for (const raw of RING_FORMS) {
      const ringBatch = bellBatch(raw, false);
      expect(messageTexts(ringBatch), raw).not.toEqual(
        expect.arrayContaining([expect.stringContaining(GENERIC_REJECTION)]),
      );
      expect(ringBatch, raw).toEqual(useBatch);
    }
  });

  it('F1: after the towel muffles the bell, ring forms produce the same muffled outcome as use', () => {
    const useBatch = bellBatch('use hand bell', true);

    // Harness guard: muffled use rings the bell without the pop-quiz hazard.
    expect(messageTexts(useBatch)).toEqual(
      expect.arrayContaining([expect.stringContaining('You ring the bell.')]),
    );

    for (const raw of RING_FORMS) {
      const ringBatch = bellBatch(raw, true);
      expect(messageTexts(ringBatch), raw).not.toEqual(
        expect.arrayContaining([expect.stringContaining(GENERIC_REJECTION)]),
      );
      expect(ringBatch, raw).toEqual(useBatch);
    }
  });

  it('F1: ring is a declared use alias advertised in the help text', async () => {
    const { COMMAND_TABLE, helpText } = await loadCommandTable();
    const useSpec = COMMAND_TABLE.find((entry) => entry.verb === 'use');

    expect(
      useSpec?.aliases,
      'ring must be declared on the use entry of the canonical table',
    ).toEqual(expect.arrayContaining(['ring']));
    expect(
      hasCommandToken(helpText(), 'ring'),
      'ring must be advertised in the generated help',
    ).toBe(true);

    const useLine = helpText()
      .split('\n')
      .find((line) => line.startsWith('- `use '));
    expect(useLine, 'the use command line must be in the help').toBeDefined();
    expect(useLine).toContain('ring');
  });
});
