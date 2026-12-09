// Red tests for the give/show object topic path (plan §1 item 3; matrix P-02).
// Object resolution, transfer announcement, protected item refusal and the
// canonical absence lines are all observed through events and state deltas.
import { describe, expect, it } from 'vitest';
import { displayNameOf, withArticle } from '../../src/core/displayNames';
import { PROTECTED_ITEM_REFUSAL } from '../../src/core/commands/PuzzleItemProtection';
import type { Effect } from '../../src/core/effects/Effect';
import type { GameEvent } from '../../src/core/events/GameEvent';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import { scopedAliases } from '../fixtures/aliases';
import { topic } from '../fixtures/npcs';
import {
  conversationOf,
  DEFAULT_REPLY,
  DEFAULT_TOPIC_ID,
  FIRST_ACTOR_ID,
  FIRST_ALIAS,
  messagesOf,
  sessionBundle,
  sessionGame,
  sessionState,
  spokenOf,
} from '../fixtures/conversationSession';

const INSTRUCTION = 'The fixture speaker hands over the record.';
const ABSENCE = 'You cannot see that here.';

const LAMP: ItemDefinition = {
  id: 'lamp',
  name: 'Lamp',
  aliases: scopedAliases('lamp'),
  portable: true,
  description: 'A small lamp.',
  initialRoom: 'room-stub-start',
};

function objectTopic(effects: readonly Effect[] = []) {
  return topic({
    id: 'topic-give-lamp',
    actorId: FIRST_ACTOR_ID,
    match: { kind: 'askTell', objectIds: ['lamp'] },
    responses: [INSTRUCTION],
    strategy: { kind: 'sequence' },
    effects,
  });
}

function catchAllTopic() {
  return topic({
    id: DEFAULT_TOPIC_ID,
    actorId: FIRST_ACTOR_ID,
    match: { kind: 'askTell', objectIds: [] },
    responses: [DEFAULT_REPLY],
    strategy: { kind: 'sequence' },
  });
}

function roomScopedTopic() {
  return topic({
    id: 'topic-remote',
    actorId: FIRST_ACTOR_ID,
    isActive: { kind: 'in-room', roomId: 'room-stub-north' },
    responses: [INSTRUCTION],
    strategy: { kind: 'sequence' },
  });
}

function transfers(events: readonly GameEvent[]): GameEvent[] {
  return events.filter(
    (event) =>
      event.type === 'item-moved' &&
      event.itemId === 'lamp' &&
      event.fromOwnerId === 'player' &&
      event.toOwnerId === FIRST_ACTOR_ID,
  );
}

function handLineFor(bundle: ContentBundle): string {
  const actor = bundle.actors.getById(FIRST_ACTOR_ID);
  return `You hand ${withArticle(LAMP.name)} to ${displayNameOf(actor, FIRST_ALIAS)}.`;
}

function handLines(events: readonly GameEvent[]): string[] {
  return messagesOf(events).filter((text) => text.startsWith('You hand '));
}

function protectedBundle(topicEffects: readonly Effect[] = []): ContentBundle {
  return sessionBundle({
    topics: [objectTopic(topicEffects)],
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

describe('give and show object topics (npcs.md §3, §4)', () => {
  it.each([`give ${FIRST_ALIAS} lamp`, `give lamp to ${FIRST_ALIAS}`])(
    'NPC-SHOW-GIVE-01-01: %s transfers the carried item and announces the hand line once',
    (command) => {
      const bundle = sessionBundle({ topics: [objectTopic()] });
      const state = sessionState();
      const handLine = handLineFor(bundle);
      const { game } = sessionGame({ bundle, state });

      const events = game.submit(command);

      expect(
        spokenOf(events).filter((text) => text === INSTRUCTION),
      ).toHaveLength(1);
      expect(transfers(events)).toHaveLength(1);
      expect(handLines(events)).toEqual([handLine]);
      expect(state.player.inventory).not.toContain('lamp');
      expect(
        (state.npcs[FIRST_ACTOR_ID]?.inventory ?? []).filter(
          (id) => id === 'lamp',
        ),
      ).toHaveLength(1);
    },
  );

  it('NPC-SHOW-GIVE-01-02: give reaches the default catch-all and transfers once', () => {
    const bundle = sessionBundle({ topics: [catchAllTopic()] });
    const state = sessionState();
    const handLine = handLineFor(bundle);
    const { game } = sessionGame({ bundle, state });

    const events = game.submit(`give ${FIRST_ALIAS} lamp`);

    expect(
      spokenOf(events).filter((text) => text === DEFAULT_REPLY),
    ).toHaveLength(1);
    expect(transfers(events)).toHaveLength(1);
    expect(handLines(events)).toEqual([handLine]);
    expect(state.player.inventory).not.toContain('lamp');
    expect(state.npcs[FIRST_ACTOR_ID]?.inventory).toContain('lamp');
  });

  it('NPC-SHOW-GIVE-01-11: give still refuses a puzzle-protected item with no transfer or hand line', () => {
    const bundle = protectedBundle();
    const state = sessionState();
    const before = JSON.stringify(state.player.inventory);
    const { game } = sessionGame({ bundle, state });

    const events = game.submit(`give ${FIRST_ALIAS} lamp`);

    expect(
      messagesOf(events).filter((text) => text === PROTECTED_ITEM_REFUSAL),
    ).toHaveLength(1);
    expect(transfers(events)).toEqual([]);
    expect(handLines(events)).toEqual([]);
    expect(JSON.stringify(state.player.inventory)).toBe(before);
    expect(state.npcs[FIRST_ACTOR_ID]?.inventory ?? []).not.toContain('lamp');
  });

  it('NPC-SHOW-GIVE-01-12: give with an authored transfer announces the hand line once', () => {
    const authoredTransfer: Effect = {
      kind: 'transfer-item',
      itemId: 'lamp',
      fromOwnerId: 'player',
      toOwnerId: FIRST_ACTOR_ID,
    };
    const bundle = sessionBundle({
      topics: [objectTopic([authoredTransfer])],
    });
    const state = sessionState();
    const handLine = handLineFor(bundle);
    const { game } = sessionGame({ bundle, state });

    const events = game.submit(`give ${FIRST_ALIAS} lamp`);

    expect(transfers(events)).toHaveLength(1);
    expect(handLines(events)).toEqual([handLine]);
    expect(state.player.inventory).not.toContain('lamp');
    expect(
      (state.npcs[FIRST_ACTOR_ID]?.inventory ?? []).filter(
        (id) => id === 'lamp',
      ),
    ).toHaveLength(1);
  });

  it('ICP-GIVE-01: an authored give transfer still applies for a required item and speaks one hand line', () => {
    const authoredTransfer: Effect = {
      kind: 'transfer-item',
      itemId: 'lamp',
      fromOwnerId: 'player',
      toOwnerId: FIRST_ACTOR_ID,
    };
    const bundle = protectedBundle([authoredTransfer]);
    const state = sessionState();
    const { game } = sessionGame({ bundle, state });

    const events = game.submit(`give ${FIRST_ALIAS} lamp`);

    expect(messagesOf(events)).not.toContain(PROTECTED_ITEM_REFUSAL);
    expect(transfers(events)).toHaveLength(1);
    expect(handLines(events)).toHaveLength(1);
  });

  it('P-02: a give resolves the direct object topic and opens the session', () => {
    const bundle = sessionBundle({ topics: [objectTopic()] });
    const state = sessionState();
    const { game } = sessionGame({ bundle, state });

    const events = game.submit(`give lamp to ${FIRST_ALIAS}`);

    expect(spokenOf(events)).toContain(INSTRUCTION);
    expect(conversationOf(state)?.actorId).toBe(FIRST_ACTOR_ID);
  });

  it('P-02: an addressed show resolves the same object topic', () => {
    const bundle = sessionBundle({ topics: [objectTopic()] });
    const state = sessionState();
    const { game } = sessionGame({ bundle, state });

    const events = game.submit(`show lamp to ${FIRST_ALIAS}`);

    expect(spokenOf(events)).toContain(INSTRUCTION);
    expect(conversationOf(state)?.actorId).toBe(FIRST_ACTOR_ID);
  });

  it('P-02: a transfer announces the handover once with the canonical naming', () => {
    const bundle = sessionBundle({ topics: [objectTopic()] });
    const state = sessionState();
    const { game } = sessionGame({ bundle, state });

    const events = game.submit(`give lamp to ${FIRST_ALIAS}`);

    const actor = bundle.actors.getById(FIRST_ACTOR_ID);
    const expected = `You hand ${withArticle(LAMP.name)} to ${displayNameOf(actor, FIRST_ALIAS)}.`;
    expect(transfers(events)).toHaveLength(1);
    expect(messagesOf(events).filter((text) => text === expected)).toEqual([
      expected,
    ]);
    expect(state.player.inventory).not.toContain('lamp');
    expect(state.npcs[FIRST_ACTOR_ID]?.inventory).toContain('lamp');
  });

  it('P-02: an item still needed by an unsolved puzzle is refused with no transfer', () => {
    const bundle = protectedBundle();
    const state = sessionState();
    const before = JSON.stringify(state.player.inventory);
    const { game } = sessionGame({ bundle, state });

    const events = game.submit(`give lamp to ${FIRST_ALIAS}`);

    expect(messagesOf(events)).toContain(PROTECTED_ITEM_REFUSAL);
    expect(transfers(events)).toEqual([]);
    expect(JSON.stringify(state.player.inventory)).toBe(before);
  });

  it('P-02: an unnameable item for a known actor gets the canonical absence line', () => {
    const bundle = sessionBundle({ topics: [roomScopedTopic()] });
    const state = sessionState();
    const before = JSON.stringify(state);
    const { game } = sessionGame({ bundle, state });

    const events = game.submit(`give ${FIRST_ALIAS} phantom`);

    expect(messagesOf(events)).toEqual([ABSENCE]);
    expect(spokenOf(events)).toEqual([]);
    expect(JSON.stringify(state)).toBe(before);
  });

  it('P-02: an item out of the room gets You cannot see that here. with no state delta', () => {
    const bundle = sessionBundle({
      topics: [roomScopedTopic()],
      items: [{ ...LAMP, initialRoom: 'room-stub-north' }],
    });
    const state = sessionState({
      dtoOverrides: {
        player: {
          position: {
            worldId: 'world-stub',
            areaId: 'area-stub',
            roomId: 'room-stub-start',
          },
          inventory: [],
          lives: 3,
        },
        rooms: {
          'room-stub-start': { inventory: [] },
          'room-stub-north': { inventory: ['lamp'] },
        },
      },
    });
    const before = JSON.stringify(state);
    const { game } = sessionGame({ bundle, state });

    const events = game.submit(`give ${FIRST_ALIAS} lamp`);

    expect(messagesOf(events)).toEqual([ABSENCE]);
    expect(transfers(events)).toEqual([]);
    expect(JSON.stringify(state)).toBe(before);
  });
});
