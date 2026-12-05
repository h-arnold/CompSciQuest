// W7C-13: `read` is an alias of the existing `examine` verb, not a new command
// kind and not a separate handler (application-and-ui.md §5.2). The command
// resolves exactly like `examine treatise` against the committed authored
// bundle, and resolution changes no state.
import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import type { GameState } from '../../src/core/GameState';
import { authoredBundle, authoredState } from '../fixtures/authored';
import { loadParser } from '../fixtures/parser';

const CONCOURSE_ROOM = 'room-1-4-concourse';
const TREATISE_ID = 'item-1-4-treatise';

function snapshot(state: GameState): string {
  return JSON.stringify({
    player: state.player,
    rooms: state.rooms,
    npcs: state.npcs,
    flags: state.flags,
  });
}

describe('read is an examine alias (application-and-ui.md §5.2)', () => {
  it('W7C-13: read treatise resolves exactly like examine treatise', async () => {
    const parser = await loadParser();
    const state = authoredState({ roomId: CONCOURSE_ROOM });
    const before = snapshot(state);
    const expected = { kind: 'examine', targetId: TREATISE_ID };

    expect(parser.parse('read treatise').verb).toBe('examine');
    expect(parser.parse('read treatise').nounPhrases).toEqual(['treatise']);
    expect(resolveGameCommand('read treatise', state, authoredBundle)).toEqual(
      expected,
    );
    expect(
      resolveGameCommand('examine treatise', state, authoredBundle),
      'read must use the same command shape as examine',
    ).toEqual(expected);
    expect(snapshot(state), 'resolution must change no state').toBe(before);
  });
});
