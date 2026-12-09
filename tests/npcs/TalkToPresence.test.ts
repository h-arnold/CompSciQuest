// W7C-12: out-of-room and absence behaviour is unchanged by the ask/tell
// aliases. A resolvable out-of-room actor still yields a `talk-to` command, and
// when no topic or default answers and the mandatory room evidence is unmet,
// the single existing message `You cannot see that here.` is emitted with no
// topic effects, no topic-use change and no state change (npcs.md §3, §4 step 3;
// application-and-ui.md §5.2). Every collaborator is an injected in-memory fake.
import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import type { GameState } from '../../src/core/GameState';
import {
  conversationOf,
  DEFAULT_REPLY,
  DEFAULT_TOPIC_ID,
  eventTypesOf,
  FIRST_ACTOR_ID,
  FIRST_ALIAS,
  messagesOf,
  seedConversation,
  sessionBundle,
  sessionGame,
  sessionState,
  spokenOf,
} from '../fixtures/conversationSession';
import { scopedAliases } from '../fixtures/aliases';
import { topic } from '../fixtures/npcs';

const ABSENCE = 'You cannot see that here.';
const NON_MESSAGE_CHANGE_TYPES = new Set([
  'flag-changed',
  'item-moved',
  'score-changed',
]);
const LAMP_ID = 'lamp';
const LAMP: ItemDefinition = {
  id: LAMP_ID,
  name: 'lamp',
  aliases: scopedAliases('lamp'),
  portable: true,
  description: 'A small lamp.',
  initialRoom: 'room-stub-start',
};
const ELSEWHERE_ROOM = 'room-elsewhere';
const ELSEWHERE_TOPIC_ID = 'topic-elsewhere-room';

function outOfRoomBundle() {
  return sessionBundle({
    items: [LAMP],
    topics: [
      topic({
        id: ELSEWHERE_TOPIC_ID,
        actorId: FIRST_ACTOR_ID,
        // Not a default catch-all: the subject can only be a concrete topic and
        // its mandatory positive room evidence is unmet in the player's room.
        match: { kind: 'ask', objectIds: ['item-elsewhere'] },
        isActive: {
          kind: 'all',
          of: [{ kind: 'in-room', roomId: ELSEWHERE_ROOM }],
        },
        responses: ['The fixture lesson reply must not be spoken.'],
        strategy: { kind: 'sequence' },
      }),
    ],
  });
}

// The actor's default catch-all, reachable only in the room it is scoped to
// (npcs.md T2: a room-bound actor's catch-all carries the same scope).
function defaultScopedTo(roomId: string) {
  return topic({
    id: DEFAULT_TOPIC_ID,
    actorId: FIRST_ACTOR_ID,
    match: { kind: 'askTell', objectIds: [] },
    isActive: { kind: 'in-room', roomId },
    responses: [DEFAULT_REPLY],
    strategy: { kind: 'sequence' },
  });
}

function snapshot(state: GameState): string {
  return JSON.stringify({
    player: state.player,
    rooms: state.rooms,
    npcs: state.npcs,
    flags: state.flags,
    score: state.score,
    progress: state.progress,
  });
}

describe('talk-to presence and absence (npcs.md §3, §4 step 3)', () => {
  it('W7C-12: a resolvable out-of-room actor still yields talk-to, and absence keeps one message with no state change', () => {
    const bundle = outOfRoomBundle();
    const state = sessionState();
    const beforeResolution = snapshot(state);

    expect(
      resolveGameCommand(`talk-to ${FIRST_ALIAS}`, state, bundle),
      'an out-of-room actor is still resolvable for talk-to',
    ).toEqual({ kind: 'talk-to', actorId: FIRST_ACTOR_ID });
    expect(
      resolveGameCommand(`show ${FIRST_ALIAS} lamp`, state, bundle),
      'the show command itself is not the unknown branch',
    ).toEqual({ kind: 'show', actorId: FIRST_ACTOR_ID, itemId: LAMP_ID });
    expect(snapshot(state)).toBe(beforeResolution);

    const { game, state: live } = sessionGame({ bundle, state });
    const beforeTurn = snapshot(live);
    const usesBefore = JSON.stringify(live.npcs[FIRST_ACTOR_ID]?.topicUses);

    const events = game.submit(`show ${FIRST_ALIAS} lamp`);

    expect(messagesOf(events)).toEqual([ABSENCE]);
    expect(conversationOf(live)?.actorId).toBe(FIRST_ACTOR_ID);
    expect(
      events.filter((event) => NON_MESSAGE_CHANGE_TYPES.has(event.type)),
      'the absence branch applies no topic effects',
    ).toEqual([]);
    expect(
      JSON.stringify(live.npcs[FIRST_ACTOR_ID]?.topicUses),
      'the absence branch counts no topic use',
    ).toBe(usesBefore);
    expect(snapshot(live), 'the absence branch changes no gameplay state').toBe(
      beforeTurn,
    );
  });

  it('NPC-PRESENCE-02: an idle talk-to with no active default emits one absence message and changes nothing', () => {
    const bundle = outOfRoomBundle();
    // The session is already open, so this turn is an idle `talk-to` and never
    // runs conversation start (npcs.md §4 step 3).
    const state = seedConversation(sessionState(), FIRST_ACTOR_ID);
    const { game, state: live } = sessionGame({ bundle, state });
    const beforeTurn = snapshot(live);
    const usesBefore = JSON.stringify(live.npcs[FIRST_ACTOR_ID]?.topicUses);

    const events = game.submit(`talk ${FIRST_ALIAS}`);

    expect(messagesOf(events)).toEqual([ABSENCE]);
    expect(
      eventTypesOf(events),
      'the absence branch emits exactly one canonical message event',
    ).toEqual(['message']);
    expect(spokenOf(events), 'the absence branch speaks no npc-spoke').toEqual(
      [],
    );
    expect(
      JSON.stringify(live.npcs[FIRST_ACTOR_ID]?.topicUses),
      'the absence branch counts no topic use',
    ).toBe(usesBefore);
    expect(snapshot(live), 'the absence branch changes no gameplay state').toBe(
      beforeTurn,
    );
    expect(
      conversationOf(live)?.actorId,
      'the session still names the same actor',
    ).toBe(FIRST_ACTOR_ID);
  });

  // npcs.md §4 step 3: an idle talk-to that no active default can answer still
  // speaks through the absence branch when the actor is out of the room. §5
  // reserves the default catch-all for an idle talk-to, so a default scoped to
  // another room must not be spoken from here.
  it('NPC-PRESENCE-03: an idle talk-to on an out-of-room actor with an elsewhere-scoped default emits one absence message and changes nothing', () => {
    const bundle = sessionBundle({ topics: [defaultScopedTo(ELSEWHERE_ROOM)] });
    const state = seedConversation(sessionState(), FIRST_ACTOR_ID);
    const { game, state: live } = sessionGame({ bundle, state });
    const beforeTurn = snapshot(live);
    const usesBefore = JSON.stringify(live.npcs[FIRST_ACTOR_ID]?.topicUses);

    const events = game.submit(`talk ${FIRST_ALIAS}`);

    expect(messagesOf(events)).toEqual([ABSENCE]);
    expect(
      eventTypesOf(events),
      'the absence branch emits exactly one canonical message event',
    ).toEqual(['message']);
    expect(
      spokenOf(events),
      'the elsewhere-scoped default is not spoken from another room',
    ).toEqual([]);
    expect(
      JSON.stringify(live.npcs[FIRST_ACTOR_ID]?.topicUses),
      'the absence branch counts no topic use',
    ).toBe(usesBefore);
    expect(snapshot(live), 'the absence branch changes no gameplay state').toBe(
      beforeTurn,
    );
  });

  // Control: the same actor, same alias and same default topic, active in the
  // player's room, still speaks the default (npcs.md §5). It keeps the fix from
  // suppressing legitimate idle talk.
  it('NPC-PRESENCE-03-GUARD: an idle talk-to on the same actor with an in-room default still speaks it', () => {
    const bundle = sessionBundle({
      topics: [defaultScopedTo('room-stub-start')],
    });
    const state = seedConversation(sessionState(), FIRST_ACTOR_ID);
    const { game } = sessionGame({ bundle, state });

    const events = game.submit(`talk ${FIRST_ALIAS}`);

    expect(spokenOf(events)).toEqual([DEFAULT_REPLY]);
    expect(eventTypesOf(events)).toEqual(['npc-spoke']);
    expect(messagesOf(events)).toEqual([]);
  });
});
