// Red tests for the NPC-SHOW-GIVE-01 contract: `show` displays a carried item
// through the canonical `message` channel and leaves ownership with the player,
// while authored topic effects still run. Every collaborator is an in-memory
// fake; IDs, replies and effects are declared inline (npcs.md §4 step 6;
// application-and-ui.md §5.2/§5.3; puzzles.md §2; shared-rules.md §2).
import { describe, expect, it } from 'vitest';
import { PROTECTED_ITEM_REFUSAL } from '../../src/core/commands/PuzzleItemProtection';
import { displayNameOf, withArticle } from '../../src/core/displayNames';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import type { Effect } from '../../src/core/effects/Effect';
import type { GameEvent } from '../../src/core/events/GameEvent';
import type { GameState } from '../../src/core/GameState';
import { scopedAliases } from '../fixtures/aliases';
import { topic } from '../fixtures/npcs';
import {
  FIRST_ACTOR_ID,
  FIRST_ALIAS,
  messagesOf,
  sessionBundle,
  sessionGame,
  sessionState,
  spokenOf,
} from '../fixtures/conversationSession';

const ITEM_ID = 'lamp';
const SHOW_REPLY = 'The fixture speaker shows the record.';
const DEFAULT_REPLY = 'The fixture speaker changes the subject.';
const ABSENCE = 'You cannot see that here.';
const UNCLEAR = "I don't understand that.";

const LAMP: ItemDefinition = {
  id: ITEM_ID,
  name: 'Lamp',
  aliases: scopedAliases('lamp'),
  portable: true,
  description: 'A small lamp.',
  initialRoom: 'room-stub-start',
};

function objectTopic(effects: readonly Effect[] = []) {
  return topic({
    id: 'topic-show-lamp',
    actorId: FIRST_ACTOR_ID,
    match: { kind: 'askTell', objectIds: [ITEM_ID] },
    responses: [SHOW_REPLY],
    strategy: { kind: 'sequence' },
    effects,
  });
}

function catchAllTopic() {
  return topic({
    id: 'topic-show-default',
    actorId: FIRST_ACTOR_ID,
    match: { kind: 'askTell', objectIds: [] },
    responses: [DEFAULT_REPLY],
    strategy: { kind: 'sequence' },
  });
}

// The actor's only topic is active in the next room, so the actor leaves unmet
// mandatory positive room evidence (npcs.md §4 step 3).
function roomScopedTopic() {
  return topic({
    id: 'topic-show-remote',
    actorId: FIRST_ACTOR_ID,
    match: { kind: 'askTell', objectIds: [ITEM_ID] },
    isActive: { kind: 'in-room', roomId: 'room-stub-north' },
    responses: [SHOW_REPLY],
    strategy: { kind: 'sequence' },
  });
}

function protectedBundle(): ContentBundle {
  return sessionBundle({
    topics: [objectTopic()],
    items: [
      {
        ...LAMP,
        targetedUses: [
          {
            targetId: 'fixture-target',
            roomId: 'room-stub-start',
            effects: [{ kind: 'set-flag', flag: 'lamp-linked', value: true }],
          },
        ],
      },
    ],
    puzzles: [
      {
        id: 'fixture-puzzle',
        topicId: 'fixture-topic',
        requirements: [{ kind: 'flag-set', flag: 'lamp-linked' }],
        onSolve: [],
        score: 1,
        dependsOn: [],
      },
    ],
  });
}

function displayShowLine(bundle: ContentBundle): string {
  const actor = bundle.actors.getById(FIRST_ACTOR_ID);
  return `You show ${withArticle(LAMP.name)} to ${displayNameOf(actor, FIRST_ALIAS)}.`;
}

function showLines(events: readonly GameEvent[]): string[] {
  return messagesOf(events).filter((text) => text.startsWith('You show '));
}

function handLines(events: readonly GameEvent[]): string[] {
  return messagesOf(events).filter((text) => text.startsWith('You hand '));
}

function transfers(events: readonly GameEvent[]): GameEvent[] {
  return events.filter(
    (event) =>
      event.type === 'item-moved' &&
      event.itemId === ITEM_ID &&
      event.fromOwnerId === 'player' &&
      event.toOwnerId === FIRST_ACTOR_ID,
  );
}

function movedEvents(events: readonly GameEvent[]): GameEvent[] {
  return events.filter(
    (event) => event.type === 'item-moved' && event.itemId === ITEM_ID,
  );
}

function stateHolding(
  inventory: readonly string[],
  roomInventory: readonly string[],
): GameState {
  return sessionState({
    dtoOverrides: {
      player: {
        position: {
          worldId: 'world-stub',
          areaId: 'area-stub',
          roomId: 'room-stub-start',
        },
        inventory: [...inventory],
        lives: 3,
      },
      rooms: {
        'room-stub-start': { inventory: [...roomInventory] },
        'room-stub-north': { inventory: [] },
      },
    },
  });
}

describe('show displays the carried item (npcs.md §4 step 6)', () => {
  it.each([
    `show ${FIRST_ALIAS} ${ITEM_ID}`,
    `show ${ITEM_ID} to ${FIRST_ALIAS}`,
  ])(
    'NPC-SHOW-GIVE-01-03: %s displays the object topic item without transfer',
    (command) => {
      const bundle = sessionBundle({ topics: [objectTopic()] });
      const state = sessionState();
      const showLine = displayShowLine(bundle);
      const { game } = sessionGame({ bundle, state });

      const events = game.submit(command);

      expect(
        spokenOf(events).filter((text) => text === SHOW_REPLY),
      ).toHaveLength(1);
      expect(transfers(events)).toHaveLength(0);
      expect(handLines(events)).toEqual([]);
      expect(showLines(events)).toEqual([showLine]);
      expect(state.player.inventory).toContain(ITEM_ID);
      expect(state.npcs[FIRST_ACTOR_ID]?.inventory ?? []).not.toContain(
        ITEM_ID,
      );
    },
  );

  it('NPC-SHOW-GIVE-01-04: show reaches the default catch-all and displays without transfer', () => {
    const bundle = sessionBundle({ topics: [catchAllTopic()] });
    const state = sessionState();
    const showLine = displayShowLine(bundle);
    const { game } = sessionGame({ bundle, state });

    const events = game.submit(`show ${FIRST_ALIAS} ${ITEM_ID}`);

    expect(
      spokenOf(events).filter((text) => text === DEFAULT_REPLY),
    ).toHaveLength(1);
    expect(showLines(events)).toEqual([showLine]);
    expect(handLines(events)).toEqual([]);
    expect(transfers(events)).toHaveLength(0);
    expect(state.player.inventory).toContain(ITEM_ID);
    expect(state.npcs[FIRST_ACTOR_ID]?.inventory ?? []).not.toContain(ITEM_ID);
  });

  it('NPC-SHOW-GIVE-01-05: show presents a puzzle-protected item without the give refusal', () => {
    const bundle = protectedBundle();
    const state = sessionState();
    const showLine = displayShowLine(bundle);
    const before = JSON.stringify(state.player.inventory);
    const { game } = sessionGame({ bundle, state });

    const events = game.submit(`show ${FIRST_ALIAS} ${ITEM_ID}`);

    expect(spokenOf(events).filter((text) => text === SHOW_REPLY)).toHaveLength(
      1,
    );
    expect(messagesOf(events)).not.toContain(PROTECTED_ITEM_REFUSAL);
    expect(showLines(events)).toEqual([showLine]);
    expect(movedEvents(events)).toEqual([]);
    expect(JSON.stringify(state.player.inventory)).toBe(before);
  });

  it('NPC-SHOW-GIVE-01-06: an authored transfer-item effect still displays without a hand line', () => {
    const authoredTransfer: Effect = {
      kind: 'transfer-item',
      itemId: ITEM_ID,
      fromOwnerId: 'player',
      toOwnerId: FIRST_ACTOR_ID,
    };
    const bundle = sessionBundle({
      topics: [objectTopic([authoredTransfer])],
    });
    const state = sessionState();
    const showLine = displayShowLine(bundle);
    const { game } = sessionGame({ bundle, state });

    const events = game.submit(`show ${FIRST_ALIAS} ${ITEM_ID}`);

    expect(transfers(events)).toHaveLength(1);
    expect(showLines(events)).toEqual([showLine]);
    expect(handLines(events)).toEqual([]);
    expect(state.player.inventory).not.toContain(ITEM_ID);
    expect(
      (state.npcs[FIRST_ACTOR_ID]?.inventory ?? []).filter(
        (id) => id === ITEM_ID,
      ),
    ).toHaveLength(1);
  });

  it.each(['give', 'show'])(
    'NPC-SHOW-GIVE-01-07: %s of an item the player does not carry replies and changes nothing',
    (verb) => {
      const bundle = sessionBundle({ topics: [objectTopic()] });
      const state = stateHolding([], [ITEM_ID]);
      const before = JSON.stringify(state);
      const { game } = sessionGame({ bundle, state });

      const events = game.submit(`${verb} ${FIRST_ALIAS} ${ITEM_ID}`);

      expect(
        messagesOf(events).filter((text) => text === 'You do not have that.'),
      ).toEqual(['You do not have that.']);
      expect(
        events.some((event) => event.type === 'conversation-started'),
      ).toBe(false);
      expect(showLines(events)).toEqual([]);
      expect(handLines(events)).toEqual([]);
      expect(movedEvents(events)).toEqual([]);
      expect(JSON.stringify(state)).toBe(before);
    },
  );

  it('NPC-SHOW-GIVE-01-08: show of an unnameable item for an out-of-room actor keeps the absence line', () => {
    const bundle = sessionBundle({ topics: [roomScopedTopic()] });
    const state = sessionState();
    const before = JSON.stringify(state);
    const { game } = sessionGame({ bundle, state });

    const events = game.submit(`show ${FIRST_ALIAS} phantom`);

    expect(messagesOf(events)).toEqual([ABSENCE]);
    expect(showLines(events)).toEqual([]);
    expect(movedEvents(events)).toEqual([]);
    expect(JSON.stringify(state)).toBe(before);
  });

  it('NPC-SHOW-GIVE-01-09: show of an unnameable item for a present actor keeps the unclear line', () => {
    const bundle = sessionBundle({ topics: [] });
    const state = sessionState();
    const before = JSON.stringify(state);
    const { game } = sessionGame({ bundle, state });

    const events = game.submit(`show ${FIRST_ALIAS} phantom`);

    expect(messagesOf(events)).toEqual([UNCLEAR]);
    expect(showLines(events)).toEqual([]);
    expect(movedEvents(events)).toEqual([]);
    expect(JSON.stringify(state)).toBe(before);
  });

  it('NPC-SHOW-GIVE-01-10: a carried item shown to an out-of-room actor keeps the absence line and the item', () => {
    const bundle = sessionBundle({ topics: [roomScopedTopic()] });
    const state = sessionState();
    const { game } = sessionGame({ bundle, state });

    const events = game.submit(`show ${FIRST_ALIAS} ${ITEM_ID}`);

    expect(messagesOf(events).filter((text) => text === ABSENCE)).toHaveLength(
      1,
    );
    expect(transfers(events)).toHaveLength(0);
    expect(state.player.inventory).toContain(ITEM_ID);
  });
});
