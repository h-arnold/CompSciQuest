// W7-F1 — the shared `unknown` verb handler
// (src/core/commands/verbs/worldHandlers.ts)
// must give one in-voice reply for every near miss. State and bundle are
// in-memory fixtures: no real storage, clock, random source or network.
import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import type { GameEvent } from '../../src/core/events/GameEvent';
import {
  authoredBundle,
  authoredGame,
  authoredState,
  gameplaySnapshot,
  messageTexts,
  readSave,
} from '../fixtures/authored';

const OLD_BARE_LINE = "I don't understand that.";
const PARSER_ERROR_WORDING = /parser error|unknown command/iu;

const NEAR_MISSES: readonly string[] = [
  'take practice key from its thread',
  'examine clive',
  'take clive',
];

function messageEvents(
  events: readonly GameEvent[],
): Array<Extract<GameEvent, { type: 'message' }>> {
  return events.filter(
    (event): event is Extract<GameEvent, { type: 'message' }> =>
      event.type === 'message',
  );
}

describe('W7-F1 — shared unknown command feedback', () => {
  for (const raw of NEAR_MISSES) {
    it(`W7-F1: '${raw}' emits one friendly in-voice message and changes no gameplay state`, () => {
      const state = authoredState({
        roomId: 'room-assistance-demonstration',
      });
      // Precondition: the near miss resolves through the shared unknown path.
      // No verb, alias or ward-only exception is added by the test.
      expect(resolveGameCommand(raw, state, authoredBundle)).toMatchObject({
        kind: 'unknown',
      });

      const { game, storage } = authoredGame({ state });
      const before = readSave(game, storage).dto.state;
      const batch = game.submit(raw);
      const after = readSave(game, storage).dto.state;

      expect(messageEvents(batch)).toHaveLength(1);
      const text = messageTexts(batch)[0] ?? '';
      expect(text.trim()).not.toBe('');
      expect(text).not.toContain(OLD_BARE_LINE);
      expect(text).not.toMatch(PARSER_ERROR_WORDING);

      expect(gameplaySnapshot(after)).toBe(gameplaySnapshot(before));
      expect(game.getViewData().turn).toBe(before.turn + 1);
    });
  }
});
