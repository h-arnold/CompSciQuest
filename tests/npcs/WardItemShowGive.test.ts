// W7F-SHOW-* contract against the real generated ward bundle. `show` presents
// a carried item without moving it; `give` performs exactly one built-in
// transfer. Every collaborator (storage, clock, randomness, bus) is an injected
// in-memory fake; the ward content comes from loadContent() through the
// authored fixtures (shared-rules.md §5; application-and-ui.md §5.2/§9;
// npcs.md §4 step 6). The in-memory topic cases are deliberately independent of
// this generated-content fixture.
import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import { displayNameOf, withArticle } from '../../src/core/displayNames';
import type { GameEvent } from '../../src/core/events/GameEvent';
import type { GameState } from '../../src/core/GameState';
import type { ConditionalText } from '../../src/content/ConditionalText';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import { scopedAliases } from '../fixtures/aliases';
import { topic } from '../fixtures/npcs';
import {
  authoredBundle,
  authoredGame,
  authoredState,
} from '../fixtures/authored';
import {
  FIRST_ACTOR_ID,
  FIRST_ALIAS,
  messagesOf,
  seedConversation,
  sessionBundle,
  sessionGame,
  sessionState,
  spokenOf,
} from '../fixtures/conversationSession';

const ITEM_ID = 'item-assistance-practice-block';
const ACTOR_ID = 'npc-mateo';
const ACTOR_ALIAS = 'mateo';
const ROOM_ID = 'room-assistance-demonstration';

// The exact lines pinned by W7F-SHOW-03. Derived from the generated naming
// below, so a content drift must fail the derivation test as well.
const SHOW_LINE = 'You show the practice block to Mateo.';
const GIVE_LINE = 'You hand the practice block to Mateo.';
const ALREADY_HELD =
  'You already have the practice block with you. Check your inventory or try using it.';
const UNKNOWN = "I don't understand that.";

// Small in-memory topic fixture, independent of the generated ward bundle.
const FIXTURE_ITEM_ID = 'lamp';
const FIXTURE_REPLY = 'The fixture speaker answers the object question.';
// CT-ITEM type flip: ItemDefinition.description becomes ConditionalText in
// S4; extract plain-or-default instead of assuming a string. The authored
// card is a plain string today, so the extracted text is unchanged.
function plainItemText(value: ConditionalText | undefined): string {
  if (value === undefined) return '';
  return typeof value === 'string' ? value : value.default;
}

const FIXTURE_LAMP: ItemDefinition = {
  id: FIXTURE_ITEM_ID,
  name: 'Lamp',
  aliases: scopedAliases('lamp'),
  portable: true,
  description: 'A small lamp.',
  initialRoom: 'room-stub-start',
};

function objectTopic() {
  return topic({
    id: 'topic-object-show-give',
    actorId: FIRST_ACTOR_ID,
    match: { kind: 'askTell', objectIds: [FIXTURE_ITEM_ID] },
    responses: [FIXTURE_REPLY],
    strategy: { kind: 'sequence' },
    effects: [],
  });
}

function fixtureBundle() {
  return sessionBundle({
    topics: [objectTopic()],
    items: [FIXTURE_LAMP],
  });
}

function fixtureGame() {
  return sessionGame({ bundle: fixtureBundle(), state: sessionState() });
}

function showLines(events: readonly GameEvent[]): string[] {
  return messagesOf(events).filter((text) => text.startsWith('You show '));
}

function handLines(events: readonly GameEvent[]): string[] {
  return messagesOf(events).filter((text) => text.startsWith('You hand '));
}

function movesOfItem(events: readonly GameEvent[]): GameEvent[] {
  return events.filter(
    (event) => event.type === 'item-moved' && event.itemId === ITEM_ID,
  );
}

function movesFromPlayer(events: readonly GameEvent[]): GameEvent[] {
  return movesOfItem(events).flatMap((event) =>
    event.type === 'item-moved' && event.fromOwnerId === 'player'
      ? [event]
      : [],
  );
}

function movesToMateo(events: readonly GameEvent[]): GameEvent[] {
  return movesFromPlayer(events).flatMap((event) =>
    event.type === 'item-moved' && event.toOwnerId === ACTOR_ID ? [event] : [],
  );
}

const held = (inventory: readonly string[]): number =>
  inventory.filter((id) => id === ITEM_ID).length;

// The block must have exactly one owner after `show` (shared-rules.md §5).
function ownershipCount(state: GameState): number {
  const inRooms = Object.values(state.rooms).reduce(
    (count, room) => count + held(room.inventory),
    0,
  );
  const withNpcs = Object.values(state.npcs).reduce(
    (count, npc) => count + held(npc.inventory),
    0,
  );
  return held(state.player.inventory) + inRooms + withNpcs;
}

function wardState(isSessionOpen: boolean): GameState {
  const state = authoredState({ roomId: ROOM_ID, heldItems: [ITEM_ID] });
  if (isSessionOpen) seedConversation(state, ACTOR_ID);
  return state;
}

const SHOW_ORDERS = [
  'show Mateo practice block',
  'show practice block to Mateo',
] as const;
const GIVE_ORDERS = [
  'give Mateo practice block',
  'give practice block to Mateo',
] as const;

// The in-memory topic fixture uses the `guide`/`lamp` aliases, not ward names.
const FIXTURE_SHOW_ORDERS = [
  `show ${FIRST_ALIAS} ${FIXTURE_ITEM_ID}`,
  `show ${FIXTURE_ITEM_ID} to ${FIRST_ALIAS}`,
] as const;
const FIXTURE_GIVE_ORDERS = [
  `give ${FIRST_ALIAS} ${FIXTURE_ITEM_ID}`,
  `give ${FIXTURE_ITEM_ID} to ${FIRST_ALIAS}`,
] as const;

describe('W7 ward give/show contract (shared-rules.md §5, application-and-ui.md §5.2, npcs.md §4 step 6)', () => {
  it('W7F-SHOW-01: canonical ward lines derive from the generated item and actor naming', () => {
    const item = authoredBundle.items.getById(ITEM_ID);
    const actor = authoredBundle.actors.getById(ACTOR_ID);
    expect(item?.name).toBe('practice block');
    expect(displayNameOf(actor, ACTOR_ALIAS)).toBe('Mateo');
    expect(
      `You show ${withArticle(item?.name ?? ITEM_ID)} to ${displayNameOf(actor, ACTOR_ALIAS)}.`,
    ).toBe(SHOW_LINE);
    expect(
      `You hand ${withArticle(item?.name ?? ITEM_ID)} to ${displayNameOf(actor, ACTOR_ALIAS)}.`,
    ).toBe(GIVE_LINE);
  });

  it.each([
    ['show Mateo practice block', 'show practice block to Mateo'],
    ['give Mateo practice block', 'give practice block to Mateo'],
  ] as const)(
    'W7F-SHOW-01: %s and %s resolve to the same command shape on the ward bundle',
    (actorFirst, itemFirst) => {
      const state = wardState(false);
      const fromActorFirst = resolveGameCommand(
        actorFirst,
        state,
        authoredBundle,
      );
      expect(resolveGameCommand(itemFirst, state, authoredBundle)).toEqual(
        fromActorFirst,
      );
      expect(fromActorFirst).toEqual({
        kind: actorFirst.startsWith('show') ? 'show' : 'give',
        actorId: ACTOR_ID,
        itemId: ITEM_ID,
      });
    },
  );

  it.each(FIXTURE_SHOW_ORDERS)(
    'W7F-SHOW-01: %s with an active object topic displays without transferring',
    (command) => {
      const { game, state } = fixtureGame();
      const expected = `You show ${withArticle(FIXTURE_LAMP.name)} to ${displayNameOf(
        fixtureBundle().actors.getById(FIRST_ACTOR_ID),
        FIRST_ALIAS,
      )}.`;
      const before = JSON.stringify(state.player.inventory);

      const events = game.submit(command);

      expect(showLines(events)).toEqual([expected]);
      expect(spokenOf(events)).toEqual([FIXTURE_REPLY]);
      expect(
        events.filter(
          (event) =>
            event.type === 'item-moved' && event.itemId === FIXTURE_ITEM_ID,
        ),
      ).toEqual([]);
      expect(handLines(events)).toEqual([]);
      expect(JSON.stringify(state.player.inventory)).toBe(before);
    },
  );

  it.each(FIXTURE_GIVE_ORDERS)(
    'W7F-SHOW-02: %s with an active object topic keeps the built-in transfer',
    (command) => {
      const { game, state } = fixtureGame();
      const expected = `You hand ${withArticle(FIXTURE_LAMP.name)} to ${displayNameOf(
        fixtureBundle().actors.getById(FIRST_ACTOR_ID),
        FIRST_ALIAS,
      )}.`;

      const events = game.submit(command);

      const moves = events.filter(
        (event) =>
          event.type === 'item-moved' &&
          event.itemId === FIXTURE_ITEM_ID &&
          event.fromOwnerId === 'player' &&
          event.toOwnerId === FIRST_ACTOR_ID,
      );
      expect(moves).toHaveLength(1);
      expect(handLines(events)).toEqual([expected]);
      expect(showLines(events)).toEqual([]);
      expect(state.player.inventory).not.toContain(FIXTURE_ITEM_ID);
      expect(state.npcs[FIRST_ACTOR_ID]?.inventory).toContain(FIXTURE_ITEM_ID);
    },
  );

  it.each(
    SHOW_ORDERS.flatMap((command) =>
      ([true, false] as const).map(
        (isSessionOpen) => [command, isSessionOpen] as const,
      ),
    ),
  )(
    'W7F-SHOW-03: %s (session open: %s) keeps the ward block and prints the exact display line',
    (command, isSessionOpen) => {
      const state = wardState(isSessionOpen);
      const { game } = authoredGame({ state });
      const flagsBefore = JSON.stringify(state.flags);
      const scoreBefore = state.score;

      const events = game.submit(command);

      expect(showLines(events)).toEqual([SHOW_LINE]);
      expect(handLines(events)).toEqual([]);
      expect(movesOfItem(events)).toEqual([]);
      expect(movesFromPlayer(events)).toEqual([]);
      expect(state.player.inventory).toContain(ITEM_ID);
      expect(state.npcs[ACTOR_ID]?.inventory ?? []).not.toContain(ITEM_ID);
      expect(ownershipCount(state)).toBe(1);
      expect(JSON.stringify(state.flags)).toBe(flagsBefore);
      expect(state.score).toBe(scoreBefore);
    },
  );

  it.each(
    GIVE_ORDERS.flatMap((command) =>
      ([true, false] as const).map(
        (isSessionOpen) => [command, isSessionOpen] as const,
      ),
    ),
  )(
    'W7F-SHOW-03: %s (session open: %s) transfers the ward block once to Mateo with the hand line',
    (command, isSessionOpen) => {
      const state = wardState(isSessionOpen);
      const { game } = authoredGame({ state });

      const events = game.submit(command);

      expect(movesOfItem(events)).toHaveLength(1);
      expect(movesToMateo(events)).toHaveLength(1);
      expect(movesOfItem(events)[0]).toMatchObject({
        type: 'item-moved',
        itemId: ITEM_ID,
        fromOwnerId: 'player',
        toOwnerId: ACTOR_ID,
      });
      expect(handLines(events)).toEqual([GIVE_LINE]);
      expect(showLines(events)).toEqual([]);
      expect(state.player.inventory).not.toContain(ITEM_ID);
      expect(state.npcs[ACTOR_ID]?.inventory ?? []).toContain(ITEM_ID);
      expect(ownershipCount(state)).toBe(1);
    },
  );

  it('W7C-24 (W7F-SHOW-05): after show the ward block is examinable, take/get reply normally, and a second show displays again', () => {
    const state = wardState(false);
    const { game } = authoredGame({ state });
    const flagsBefore = JSON.stringify(state.flags);
    const scoreBefore = state.score;
    const description = plainItemText(
      authoredBundle.items.getById(ITEM_ID)?.description,
    );

    const first = game.submit('show Mateo practice block');
    expect(showLines(first)).toEqual([SHOW_LINE]);
    expect(movesOfItem(first)).toEqual([]);

    const examined = game.submit('examine practice block');
    expect(messagesOf(examined)).toContain(description);

    for (const verb of ['take', 'get'] as const) {
      const reply = game.submit(`${verb} practice block`);
      expect(messagesOf(reply)).toContain(ALREADY_HELD);
      expect(messagesOf(reply)).not.toContain(UNKNOWN);
      expect(movesOfItem(reply)).toEqual([]);
    }

    const second = game.submit('show practice block to Mateo');
    expect(showLines(second)).toEqual([SHOW_LINE]);
    expect(movesOfItem(second)).toEqual([]);

    expect(state.player.inventory).toContain(ITEM_ID);
    expect(ownershipCount(state)).toBe(1);
    expect(JSON.stringify(state.flags)).toBe(flagsBefore);
    expect(state.score).toBe(scoreBefore);
  });
});
