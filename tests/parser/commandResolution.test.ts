// RT-06: the addressed-actor seam must accept a leading article. The contract
// is the command table and name resolution in application-and-ui.md §5 plus
// npcs.md §3: "talk-to the engineer" addresses the same actor and opens the
// same conversation as "talk-to engineer". The fix is confined to this seam —
// there is no new verb and no general parser alias programme. The observed
// contract is the resolved Command and the emitted conversation-started event.
import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import type { GameEvent } from '../../src/core/events/GameEvent';
import {
  authoredBundle,
  authoredGame,
  authoredState,
} from '../fixtures/authored';
import { npcBundle, npcState } from '../fixtures/npcs';

const ENGINEER_ID = 'npc-relay-engineer';
const SWITCH_GALLERY = 'room-switch-gallery';

function submitTalk(form: string): {
  readonly events: readonly GameEvent[];
  readonly actorId: string | undefined;
} {
  const state = authoredState({ roomId: SWITCH_GALLERY });
  const { game } = authoredGame({ state });
  const events = game.submit(form);
  const start = events.find((event) => event.type === 'conversation-started');
  return {
    events,
    actorId: start?.type === 'conversation-started' ? start.actorId : undefined,
  };
}

describe('addressed actor resolution (RT-06)', () => {
  it('RT-06: talk-to the engineer resolves the actor and opens the same conversation as talk-to engineer', () => {
    const state = authoredState({ roomId: SWITCH_GALLERY });

    // Fixture guard: the bare form already addresses the engineer in this room.
    expect(
      resolveGameCommand('talk-to engineer', state, authoredBundle),
    ).toEqual({ kind: 'talk-to', actorId: ENGINEER_ID });
    const bare = submitTalk('talk-to engineer');
    expect(bare.actorId).toBe(ENGINEER_ID);

    // The only difference between the forms is the leading article.
    const article = submitTalk('talk-to the engineer');

    expect(article.actorId).toBe(ENGINEER_ID);
    expect(article.events).toContainEqual({
      type: 'conversation-started',
      actorId: ENGINEER_ID,
    });
    expect(
      resolveGameCommand('talk-to the engineer', state, authoredBundle),
    ).toEqual({ kind: 'talk-to', actorId: ENGINEER_ID });
  });

  it('RT-06: the about clause ends the actor phrase and an item is not an actor', () => {
    const state = authoredState({ roomId: 'room-1-4-concourse' });
    const before = JSON.stringify({
      player: state.player,
      rooms: state.rooms,
      npcs: state.npcs,
      flags: state.flags,
    });

    expect(
      resolveGameCommand(
        'talk to the ai about the tiles',
        state,
        authoredBundle,
      ),
      'the leading article and the about clause both reach the actor',
    ).toEqual({ kind: 'talk-to', actorId: 'npc-the-ai' });
    expect(
      resolveGameCommand('talk-to treatise', state, authoredBundle),
      'the treatise is an item, so it keeps the standard unknown reply',
    ).toEqual({ kind: 'unknown', raw: 'talk-to treatise' });
    expect(
      JSON.stringify({
        player: state.player,
        rooms: state.rooms,
        npcs: state.npcs,
        flags: state.flags,
      }),
    ).toBe(before);
  });

  it('W7C-03/W7C-09: ask <actor> about <subject> ignores the subject, and an item before about is not an actor', () => {
    const bundle = npcBundle();
    const state = npcState();

    expect(resolveGameCommand('ask guide about lamp', state, bundle)).toEqual({
      kind: 'talk-to',
      actorId: 'npc-1',
    });
    expect(
      resolveGameCommand('ask lamp about the ring', state, bundle),
    ).toEqual({ kind: 'unknown', raw: 'ask lamp about the ring' });
  });
});
