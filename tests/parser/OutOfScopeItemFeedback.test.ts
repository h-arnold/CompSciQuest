// WARD-KF3-2026-12-02 — out-of-scope item feedback (branch-matrix.md, the
// "out-of-scope item feedback" section). A valid item-first command whose item
// exists in the content bundle but is outside the player's reach must use the
// command's missing-item feedback, while a phrase naming nothing in the bundle
// keeps the existing generic reply (docs/content/difficulty-and-fairness.md
// §2.3; docs/developer/areas.md N5; docs/developer/application-and-ui.md
// §5.1/§5.2). Every collaborator is an in-memory fake: no authored YAML,
// browser storage, wall clock, Math.random, network or file system.
import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import type { Command } from '../../src/core/commands/Command';
import type { Effect } from '../../src/core/effects/Effect';
import type { GameEvent } from '../../src/core/events/GameEvent';
import type { GameState } from '../../src/core/GameState';
import type { ConversationTopic } from '../../src/core/npcs/ConversationTopic';
import type { TurnContext } from '../../src/core/TurnContext';
import {
  FIRST_ACTOR_ID,
  INITIAL_STATE_ID,
  messagesOf,
  sessionBundle,
  sessionGame,
  sessionState,
} from '../fixtures/conversationSession';
import { actorState, npcDto, topic } from '../fixtures/npcs';
import { loadVerbTable } from '../fixtures/parser';
import { catalogueOf } from '../fixtures/persistence';
import {
  messageTexts,
  stateSnapshot,
  W7_CABINET_ID,
  W7_CABINET_NAME,
  W7_KEY_ID,
  W7_KEY_NAME,
  w7UnlockBundle,
  w7UnlockContext,
  w7UnlockState,
} from '../fixtures/wardW7Infrastructure';

// User-visible strings from the canonical documents and the preserved feedback
// lines (application-and-ui.md §5.1/§5.2; areas.md N5).
const GENERIC_UNKNOWN =
  'Nothing here answers to that. Have a look around, or type help for the controls.';
const UNCLEAR = "I don't understand that.";
const ABSENCE = 'You cannot see that here.';
const MISSING = 'You do not have that.';
const NUDGE = 'That lock wants a key in hand; try the key first.';
const NEEDS_KEY_PREFIX = 'You need the ';

// Matrix inputs, quoted from the rows and built from aliases so the report and
// the tests read the same phrase.
const KEY_ALIAS = 'practice key';
const CABINET_ALIAS = 'practice cabinet';
const BLOCK_ALIAS = 'practice block';

const START_ROOM = 'room-stub-start';
const NORTH_ROOM = 'room-stub-north';

// The ward fixture leaves the practice key unowned, so this slice's
// precondition — Mateo holds it — is modelled by an NPC inventory entry. The
// bundle gains the matching actor so the live state stays coherent.
const MATEO_ID = 'npc-fixture-mateo';
const MATEO_ALIAS = 'Mateo';
const MATEO_STATE_ID = 'actorstate-mateo-idle';

interface WardUnlockFixture {
  readonly bundle: ContentBundle;
  readonly state: GameState;
}

function wardHoldingKey(): WardUnlockFixture {
  const state = w7UnlockState(false);
  return {
    bundle: {
      ...w7UnlockBundle(),
      actors: catalogueOf([
        {
          id: MATEO_ID,
          aliases: [MATEO_ALIAS],
          initialStateId: MATEO_STATE_ID,
        },
      ]),
      actorStates: catalogueOf([actorState(MATEO_STATE_ID)]),
    },
    state: {
      ...state,
      npcs: {
        [MATEO_ID]: npcDto({
          stateId: MATEO_STATE_ID,
          inventory: [W7_KEY_ID],
        }),
      },
    },
  };
}

interface HandledRaw {
  readonly command: Command;
  readonly effects: readonly Effect[];
  readonly state: GameState;
  readonly before: string;
}

async function handleUnlockRaw(raw: string): Promise<HandledRaw> {
  const table = await loadVerbTable();
  const { bundle, state } = wardHoldingKey();
  const before = stateSnapshot(state);
  const command = resolveGameCommand(raw, state, bundle);
  const context: TurnContext = { ...w7UnlockContext(state), bundle, command };
  const handler = table.getCommandHandler(command);
  expect(
    handler,
    `the command resolved from '${raw}' must have a verb handler`,
  ).toBeTypeOf('function');
  return { command, effects: handler?.(command, context) ?? [], state, before };
}

// ---------------------------------------------------------------------------
// unlock — the key exists in the bundle but Mateo holds it
// ---------------------------------------------------------------------------

describe('WARD-KF3-2026-12-02 unlock: a bundle-known key out of reach (application-and-ui.md §5.1/§5.2; areas.md N5)', () => {
  it('WARD-KF3-2026-12-02-01: unlock <item> with <target> asks for the key it needs and changes nothing', async () => {
    const { effects, state, before } = await handleUnlockRaw(
      `unlock ${KEY_ALIAS} with ${CABINET_ALIAS}`,
    );
    const texts = messageTexts(effects);

    expect(texts).toEqual([
      `You need the ${W7_KEY_NAME} in hand before it will turn in the ${W7_CABINET_NAME}.`,
    ]);
    expect(texts).not.toContain(GENERIC_UNKNOWN);
    expect(texts).not.toContain(UNCLEAR);
    expect(
      effects.filter((effect) => effect.kind === 'set-flag'),
      'a refused unlock must not set the cabinet flag',
    ).toEqual([]);
    expect(
      effects.filter((effect) => effect.kind === 'transfer-item'),
      'a refused unlock must not move the key',
    ).toEqual([]);
    expect(state.npcs[MATEO_ID]?.inventory).toContain(W7_KEY_ID);
    expect(state.player.inventory).not.toContain(W7_KEY_ID);
    expect(state.flags[`container-unlocked:${W7_CABINET_ID}`]).toBeUndefined();
    expect(stateSnapshot(state)).toBe(before);
  });

  it('WARD-KF3-2026-12-02-02: unlock <item> <target> gives the same line, without the one-target nudge', async () => {
    const { effects, state, before } = await handleUnlockRaw(
      `unlock ${KEY_ALIAS} ${CABINET_ALIAS}`,
    );
    const texts = messageTexts(effects);

    expect(texts).toEqual([
      `You need the ${W7_KEY_NAME} in hand before it will turn in the ${W7_CABINET_NAME}.`,
    ]);
    expect(texts).not.toContain(NUDGE);
    expect(texts).not.toContain(GENERIC_UNKNOWN);
    expect(texts).not.toContain(UNCLEAR);
    expect(
      effects.filter((effect) => effect.kind === 'set-flag'),
      'a refused unlock must not set the cabinet flag',
    ).toEqual([]);
    expect(
      effects.filter((effect) => effect.kind === 'transfer-item'),
      'a refused unlock must not move the key',
    ).toEqual([]);
    expect(state.npcs[MATEO_ID]?.inventory).toContain(W7_KEY_ID);
    expect(state.player.inventory).not.toContain(W7_KEY_ID);
    expect(state.flags[`container-unlocked:${W7_CABINET_ID}`]).toBeUndefined();
    expect(stateSnapshot(state)).toBe(before);
  });

  it('WARD-KF3-2026-12-02-05: unlock of a phrase naming no catalogue object keeps the generic reply', async () => {
    for (const raw of [
      'unlock nonsense',
      `unlock nonsense with ${CABINET_ALIAS}`,
    ]) {
      const { effects, state, before } = await handleUnlockRaw(raw);
      const texts = messageTexts(effects);

      expect(texts, `raw phrase: '${raw}'`).toEqual([GENERIC_UNKNOWN]);
      expect(
        texts.filter((text) => text.startsWith(NEEDS_KEY_PREFIX)),
        `raw phrase: '${raw}' must not invent a missing key`,
      ).toEqual([]);
      expect(texts, `raw phrase: '${raw}'`).not.toContain(NUDGE);
      expect(texts, `raw phrase: '${raw}'`).not.toContain(UNCLEAR);
      expect(stateSnapshot(state), `raw phrase: '${raw}'`).toBe(before);
    }
  });
});

// ---------------------------------------------------------------------------
// show/give — the block exists in the bundle but Mateo holds it
// ---------------------------------------------------------------------------

const BLOCK_ID = 'item-assistance-practice-block';
const BLOCK_NAME = 'Practice block';

const PRACTICE_BLOCK: ItemDefinition = {
  id: BLOCK_ID,
  name: BLOCK_NAME,
  aliases: [BLOCK_ALIAS],
  portable: true,
  description: 'A small practice block.',
  initialRoom: NORTH_ROOM,
};

function mateoBundle(topics: readonly ConversationTopic[] = []): ContentBundle {
  return {
    ...sessionBundle({
      actorIds: [FIRST_ACTOR_ID],
      topics,
      items: [PRACTICE_BLOCK],
    }),
    actors: catalogueOf([
      {
        id: FIRST_ACTOR_ID,
        aliases: [MATEO_ALIAS],
        initialStateId: INITIAL_STATE_ID,
      },
    ]),
  };
}

function mateoBlockState(): GameState {
  return sessionState({
    actorIds: [FIRST_ACTOR_ID],
    dtoOverrides: {
      player: {
        position: {
          worldId: 'world-stub',
          areaId: 'area-stub',
          roomId: START_ROOM,
        },
        inventory: [],
        lives: 3,
      },
      npcs: {
        [FIRST_ACTOR_ID]: npcDto({ inventory: [BLOCK_ID] }),
      },
      rooms: {
        [START_ROOM]: { inventory: [] },
        [NORTH_ROOM]: { inventory: [] },
      },
    },
  });
}

// Every submitted command advances the turn counter by design, so the
// unchanged-state check covers the observable snapshot plus the full NPC
// records, which the ward snapshot deliberately omits.
function observableState(state: GameState): string {
  return JSON.stringify({ snapshot: stateSnapshot(state), npcs: state.npcs });
}

function movedItems(events: readonly GameEvent[]): GameEvent[] {
  return events.filter((event) => event.type === 'item-moved');
}

function conversationStarts(events: readonly GameEvent[]): GameEvent[] {
  return events.filter((event) => event.type === 'conversation-started');
}

// The actor's only topic is active in the next room, so addressing him leaves
// mandatory room evidence unmet (npcs.md §4 step 3), as in
// tests/npcs/ShowDisplayContract.test.ts.
function roomScopedTopic(): ConversationTopic {
  return topic({
    id: 'topic-fixture-remote-block',
    actorId: FIRST_ACTOR_ID,
    match: { kind: 'askTell', objectIds: [BLOCK_ID] },
    isActive: { kind: 'in-room', roomId: NORTH_ROOM },
    responses: ['The fixture speaker shows the block.'],
    strategy: { kind: 'sequence' },
  });
}

describe('WARD-KF3-2026-12-02 give/show: a bundle-known item out of reach (application-and-ui.md §5.1/§5.2; areas.md N5)', () => {
  it('WARD-KF3-2026-12-02-03: show <actor> <item> for a block Mateo holds gives only the missing-item line', () => {
    const { game, state } = sessionGame({
      bundle: mateoBundle(),
      state: mateoBlockState(),
    });
    const before = observableState(state);

    const events = game.submit(`show ${MATEO_ALIAS} ${BLOCK_ALIAS}`);

    expect(messagesOf(events)).toEqual([MISSING]);
    expect(conversationStarts(events)).toEqual([]);
    expect(movedItems(events)).toEqual([]);
    expect(state.player.inventory).not.toContain(BLOCK_ID);
    expect(state.npcs[FIRST_ACTOR_ID]?.inventory).toEqual([BLOCK_ID]);
    expect(observableState(state)).toBe(before);
  });

  it.each([
    `show ${BLOCK_ALIAS} to ${MATEO_ALIAS}`,
    `give ${BLOCK_ALIAS} to ${MATEO_ALIAS}`,
  ])(
    "WARD-KF3-2026-12-02-04: '%s' gives only the missing-item line and changes nothing",
    (raw) => {
      const { game, state } = sessionGame({
        bundle: mateoBundle(),
        state: mateoBlockState(),
      });
      const before = observableState(state);

      const events = game.submit(raw);

      expect(messagesOf(events)).toEqual([MISSING]);
      expect(conversationStarts(events)).toEqual([]);
      expect(movedItems(events)).toEqual([]);
      expect(state.player.inventory).not.toContain(BLOCK_ID);
      expect(state.npcs[FIRST_ACTOR_ID]?.inventory).toEqual([BLOCK_ID]);
      expect(observableState(state)).toBe(before);
    },
  );

  it('WARD-KF3-2026-12-02-06: show of an unknown noun keeps the unclear line while Mateo is present', () => {
    const { game, state } = sessionGame({
      bundle: mateoBundle(),
      state: mateoBlockState(),
    });
    const before = observableState(state);

    const events = game.submit(`show ${MATEO_ALIAS} phantom`);

    expect(messagesOf(events)).toEqual([UNCLEAR]);
    expect(movedItems(events)).toEqual([]);
    expect(state.player.inventory).not.toContain(BLOCK_ID);
    expect(state.npcs[FIRST_ACTOR_ID]?.inventory).toEqual([BLOCK_ID]);
    expect(observableState(state)).toBe(before);
  });

  it('WARD-KF3-2026-12-02-06: show of an unknown noun keeps the absence line when the topics need another room', () => {
    const { game, state } = sessionGame({
      bundle: mateoBundle([roomScopedTopic()]),
      state: mateoBlockState(),
    });
    const before = observableState(state);

    const events = game.submit(`show ${MATEO_ALIAS} phantom`);

    expect(messagesOf(events)).toEqual([ABSENCE]);
    expect(movedItems(events)).toEqual([]);
    expect(state.player.inventory).not.toContain(BLOCK_ID);
    expect(state.npcs[FIRST_ACTOR_ID]?.inventory).toEqual([BLOCK_ID]);
    expect(observableState(state)).toBe(before);
  });
});
