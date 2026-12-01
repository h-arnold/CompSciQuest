// Player-facing score grammar from application-and-ui.md section 6.1 and
// PLAYTEST-pattern-mill.md finding 9. A single point reads in the singular.
import { describe, expect, it } from 'vitest';
import type { GameEvent } from '../../src/core/events/GameEvent';
import { makeBundle } from '../fixtures/persistence';
import { loadFormatEvent } from '../fixtures/turn';

function scoreGain(delta: number): GameEvent {
  return { type: 'score-changed', delta, total: delta, reason: 'puzzle:stub' };
}

describe('formatEvent score grammar', () => {
  it('W7PM-08: one point is singular and larger gains stay plural', async () => {
    const formatEvent = await loadFormatEvent();
    const bundle = makeBundle();
    expect(formatEvent(scoreGain(1), bundle)).toEqual([
      'You earned **1** point.',
    ]);
    expect(formatEvent(scoreGain(2), bundle)).toEqual([
      'You earned **2** points.',
    ]);
  });
});
