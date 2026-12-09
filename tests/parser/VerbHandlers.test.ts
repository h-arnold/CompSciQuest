// Verb-handler contracts from application-and-ui.md §5.1, §5.2 and §12:
// handlers return effects, never mutate state, and blocked actions stay quiet
// in state while emitting a friendly in-voice message.
import { describe, expect, it } from 'vitest';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import type { Command } from '../../src/core/commands/Command';
import type { Effect } from '../../src/core/effects/Effect';
import type { GameState, GameStateDto } from '../../src/core/GameState';
import {
  CHEST_ID,
  DOOR_ID,
  KEY_A,
  KEY_B,
  START_ROOM,
  loadVerbTable,
  makeParserBundle,
  makeParserState,
  makeTurnContext,
} from '../fixtures/parser';
import { catalogueOf } from '../fixtures/persistence';
import { scopedAliases } from '../fixtures/aliases';

function stateSnapshot(state: GameState): string {
  return JSON.stringify({
    player: state.player,
    flags: state.flags,
    rooms: state.rooms,
  });
}

function messageTexts(effects: readonly Effect[]): readonly string[] {
  return effects
    .filter(
      (effect): effect is Extract<Effect, { kind: 'message' }> =>
        effect.kind === 'message',
    )
    .map((effect) => effect.text);
}

function bareState(): GameState {
  const player = {
    position: {
      worldId: 'world-stub',
      areaId: 'area-stub',
      roomId: START_ROOM,
    },
    inventory: [],
    lives: 3,
  };
  const overrides: Partial<GameStateDto> = {
    player,
    rooms: { [START_ROOM]: { inventory: [] } },
    flags: {},
  };
  return makeParserState(overrides);
}

function permissiveState(): GameState {
  return makeParserState({
    flags: { [`door-unlocked:${DOOR_ID}`]: true },
  });
}

// Still locked: the unlock flag is explicitly false so an unlock of the door
// can succeed. Everything else the success path needs (key carried, target
// visible) comes from the makeParserState defaults, as in permissiveState().
function lockedState(): GameState {
  return makeParserState({
    flags: { [`door-unlocked:${DOOR_ID}`]: false },
  });
}

type FlagPrefix = 'door' | 'container';

// Unlocked but already open: the only unmet precondition is "target already
// open" (application-and-ui.md §5.1). Both the action flag and its unlock flag
// are set so no other reason can account for a blocked message.
function alreadyOpenState(targetId: string, prefix: FlagPrefix): GameState {
  return makeParserState({
    flags: {
      [`${prefix}-unlocked:${targetId}`]: true,
      [`${prefix}-open:${targetId}`]: true,
    },
  });
}

describe('verb handlers', () => {
  it('P-PARSE-18: a known verb dispatches to a handler that returns effects', async () => {
    const table = await loadVerbTable();
    const context = makeTurnContext();
    const command: Command = { kind: 'look' };
    const before = stateSnapshot(context.state);

    const handler = table.getCommandHandler(command);
    if (!handler) {
      throw new Error(
        'getCommandHandler must return a handler for look (application-and-ui.md §5.2)',
      );
    }
    const effects = handler(command, context);

    expect(effects.length).toBeGreaterThan(0);
    expect(effects.every((effect) => typeof effect.kind === 'string')).toBe(
      true,
    );
    expect(stateSnapshot(context.state)).toBe(before);
  });

  it('P-PARSE-19: door and container verbs set documented flags on success and leave state unchanged when blocked', async () => {
    const table = await loadVerbTable();
    const successCases: ReadonlyArray<{
      readonly command: Command;
      readonly expected: Effect;
      readonly state?: GameState;
    }> = [
      {
        command: { kind: 'open', targetId: DOOR_ID },
        expected: {
          kind: 'set-flag',
          flag: `door-open:${DOOR_ID}`,
          value: true,
        },
      },
      {
        command: { kind: 'close', targetId: DOOR_ID },
        expected: {
          kind: 'set-flag',
          flag: `door-open:${DOOR_ID}`,
          value: false,
        },
      },
      {
        command: {
          kind: 'unlock',
          itemId: KEY_A,
          targetId: DOOR_ID,
        },
        // The unlock flag starts false: an already-unlocked target is a no-op
        // with a fixed line and no flag write (application-and-ui.md §5.2).
        state: lockedState(),
        expected: {
          kind: 'set-flag',
          flag: `door-unlocked:${DOOR_ID}`,
          value: true,
        },
      },
      {
        command: { kind: 'put', itemId: KEY_A, targetId: CHEST_ID },
        expected: {
          kind: 'transfer-item',
          itemId: KEY_A,
          fromOwnerId: 'player',
          toOwnerId: CHEST_ID,
        },
      },
    ];

    for (const {
      command,
      expected,
      state = permissiveState(),
    } of successCases) {
      const before = stateSnapshot(state);
      const handler = table.getCommandHandler(command);
      if (!handler) {
        throw new Error(
          `getCommandHandler must return a handler for ${command.kind} (application-and-ui.md §5.1)`,
        );
      }

      const effects = handler(command, makeTurnContext({ state }));

      expect(effects).toContainEqual(expected);
      expect(stateSnapshot(state)).toBe(before);
    }

    const blockedCommands: readonly Command[] = successCases.map(
      ({ command }) => command,
    );
    for (const command of blockedCommands) {
      const state = bareState();
      const before = stateSnapshot(state);
      const handler = table.getCommandHandler(command);
      if (!handler) {
        throw new Error(
          `getCommandHandler must return a handler for ${command.kind} (application-and-ui.md §5.1)`,
        );
      }

      const effects = handler(command, makeTurnContext({ state }));

      expect(
        effects.some(
          (effect) => effect.kind === 'message' && effect.text.trim() !== '',
        ),
      ).toBe(true);
      expect(effects.some((effect) => effect.kind === 'set-flag')).toBe(false);
      expect(stateSnapshot(state)).toBe(before);
    }

    const alreadyOpenCases: ReadonlyArray<{
      readonly command: Command;
      readonly targetId: string;
      readonly prefix: FlagPrefix;
    }> = [
      {
        command: { kind: 'open', targetId: DOOR_ID },
        targetId: DOOR_ID,
        prefix: 'door',
      },
      {
        command: { kind: 'open', targetId: CHEST_ID },
        targetId: CHEST_ID,
        prefix: 'container',
      },
    ];
    for (const { command, targetId, prefix } of alreadyOpenCases) {
      const state = alreadyOpenState(targetId, prefix);
      const before = stateSnapshot(state);
      const flag = `${prefix}-open:${targetId}`;
      const handler = table.getCommandHandler(command);
      if (!handler) {
        throw new Error(
          `getCommandHandler must return a handler for ${command.kind} (application-and-ui.md §5.1)`,
        );
      }

      const effects = handler(command, makeTurnContext({ state }));
      const texts = effects
        .filter(
          (effect): effect is Extract<Effect, { kind: 'message' }> =>
            effect.kind === 'message',
        )
        .map((effect) => effect.text);

      expect(
        texts.some((text) => /^it(?:'s| is) already open\.$/iu.test(text)),
      ).toBe(true);
      expect(effects.some((effect) => effect.kind === 'set-flag')).toBe(false);
      expect(state.flags[flag]).toBe(true);
      expect(stateSnapshot(state)).toBe(before);
    }
  });
});

// Ratified row P-TAKE-01: `portable` gates `take`, never `drop`. `refusalText`
// is not declared on ItemDefinition yet, so the authored text is attached at
// runtime to a plain ItemDefinition-shaped object. The suite therefore still
// compiles today and can only fail on the behavioural assertions below.
describe('P-TAKE-01: portable item handling', () => {
  const PLAQUE_ID = 'plaque-1';
  const PLAQUE_DESCRIPTION =
    'A brass plaque bolted to the wall, engraved with a spiral.';
  const FALLBACK_REFUSAL = 'You cannot take that item with you.';
  const AUTHORED_REFUSAL =
    'The plaque is bolted fast; you leave the spiral where it is.';

  function portabilityState(heldByPlayer: readonly string[] = []): GameState {
    return makeParserState({
      player: {
        position: {
          worldId: 'world-stub',
          areaId: 'area-stub',
          roomId: START_ROOM,
        },
        inventory: [...heldByPlayer],
        lives: 3,
      },
      rooms: {
        [START_ROOM]: {
          inventory: heldByPlayer.includes(KEY_B)
            ? [PLAQUE_ID]
            : [PLAQUE_ID, KEY_B],
        },
      },
      flags: {},
    });
  }

  function portabilityBundle(refusalText?: string): ContentBundle {
    const plaque: ItemDefinition = {
      id: PLAQUE_ID,
      name: 'Brass plaque',
      aliases: scopedAliases('plaque'),
      portable: false,
      description: PLAQUE_DESCRIPTION,
      initialRoom: START_ROOM,
    };
    // Runtime attachment: no cast to a field that does not exist yet and no
    // `as any`. `catalogueOf` is generic, so the extra property is tolerated.
    const fixedItem =
      refusalText === undefined
        ? plaque
        : Object.assign(plaque, { refusalText });
    return {
      ...makeParserBundle(),
      items: catalogueOf([
        fixedItem,
        {
          id: KEY_B,
          name: 'Silver key',
          aliases: scopedAliases('silver key'),
          portable: true,
          description: 'A small silver key.',
          initialRoom: START_ROOM,
        },
      ]),
    };
  }

  it('P-TAKE-01: non-portable take without authored refusalText emits the exact fallback, no transfer and unchanged state, and the item remains examinable', async () => {
    const table = await loadVerbTable();
    const state = portabilityState();
    const bundle = portabilityBundle();
    const before = stateSnapshot(state);
    const command: Command = { kind: 'take', itemId: PLAQUE_ID };
    const handler = table.getCommandHandler(command);
    if (!handler) {
      throw new Error(
        'getCommandHandler must return a handler for take (application-and-ui.md §5.2)',
      );
    }

    const effects = handler(command, makeTurnContext({ state, bundle }));

    expect(messageTexts(effects)).toEqual([FALLBACK_REFUSAL]);
    expect(effects.filter((effect) => effect.kind === 'message')).toHaveLength(
      1,
    );
    expect(effects.some((effect) => effect.kind === 'transfer-item')).toBe(
      false,
    );
    expect(stateSnapshot(state)).toBe(before);
    expect(state.rooms[START_ROOM]?.inventory).toContain(PLAQUE_ID);
    expect(state.player.inventory).not.toContain(PLAQUE_ID);

    // `look at` is an alias of `examine` (§5.2), so the same handler covers it.
    const examine: Command = { kind: 'examine', targetId: PLAQUE_ID };
    const examineHandler = table.getCommandHandler(examine);
    if (!examineHandler) {
      throw new Error(
        'getCommandHandler must return a handler for examine (application-and-ui.md §5.2)',
      );
    }
    const examineEffects = examineHandler(
      examine,
      makeTurnContext({ state, bundle }),
    );
    expect(messageTexts(examineEffects)).toEqual([PLAQUE_DESCRIPTION]);
  });

  it('P-TAKE-01: non-portable take with authored refusalText emits that exact text, not the fallback, with no transfer and unchanged state', async () => {
    const table = await loadVerbTable();
    const state = portabilityState();
    const bundle = portabilityBundle(AUTHORED_REFUSAL);
    const before = stateSnapshot(state);
    const command: Command = { kind: 'take', itemId: PLAQUE_ID };
    const handler = table.getCommandHandler(command);
    if (!handler) {
      throw new Error(
        'getCommandHandler must return a handler for take (application-and-ui.md §5.2)',
      );
    }

    const effects = handler(command, makeTurnContext({ state, bundle }));

    expect(messageTexts(effects)).toEqual([AUTHORED_REFUSAL]);
    expect(effects.filter((effect) => effect.kind === 'message')).toHaveLength(
      1,
    );
    expect(effects.some((effect) => effect.kind === 'transfer-item')).toBe(
      false,
    );
    expect(stateSnapshot(state)).toBe(before);
    expect(state.rooms[START_ROOM]?.inventory).toContain(PLAQUE_ID);
    expect(state.player.inventory).not.toContain(PLAQUE_ID);
  });

  it('P-TAKE-01: an empty authored refusalText is a present value and is spoken as-is, with no transfer and unchanged state', async () => {
    const table = await loadVerbTable();
    const state = portabilityState();
    // '' is an authored value, so the runtime attachment must receive it
    // rather than omit the property (user decision of 2026-11-25). CT-ITEM-20
    // (conditional-text.md §Runtime contract) unifies refusal fallback on
    // nullish: a resolved '' refusalText is a present value and is spoken;
    // only an absent refusalText falls through to the generic refusal.
    const bundle = portabilityBundle('');
    const before = stateSnapshot(state);
    const command: Command = { kind: 'take', itemId: PLAQUE_ID };
    const handler = table.getCommandHandler(command);
    if (!handler) {
      throw new Error(
        'getCommandHandler must return a handler for take (application-and-ui.md §5.2)',
      );
    }

    const effects = handler(command, makeTurnContext({ state, bundle }));

    expect(messageTexts(effects)).toEqual(['']);
    expect(effects.filter((effect) => effect.kind === 'message')).toHaveLength(
      1,
    );
    expect(effects.some((effect) => effect.kind === 'transfer-item')).toBe(
      false,
    );
    expect(stateSnapshot(state)).toBe(before);
    expect(state.rooms[START_ROOM]?.inventory).toContain(PLAQUE_ID);
    expect(state.player.inventory).not.toContain(PLAQUE_ID);
  });

  it('P-TAKE-01: portable take transfers room -> player and emits "Taken."', async () => {
    const table = await loadVerbTable();
    const state = portabilityState();
    const bundle = portabilityBundle();
    const before = stateSnapshot(state);
    const command: Command = { kind: 'take', itemId: KEY_B };
    const handler = table.getCommandHandler(command);
    if (!handler) {
      throw new Error(
        'getCommandHandler must return a handler for take (application-and-ui.md §5.2)',
      );
    }

    const effects = handler(command, makeTurnContext({ state, bundle }));

    expect(effects).toEqual([
      {
        kind: 'transfer-item',
        itemId: KEY_B,
        fromOwnerId: START_ROOM,
        toOwnerId: 'player',
      },
      { kind: 'message', text: 'Taken.' },
    ]);
    expect(stateSnapshot(state)).toBe(before);
  });

  it('P-TAKE-01: drop shares takeHandler but has no portability gate — transfer player -> room and emit "Dropped."', async () => {
    const table = await loadVerbTable();
    const state = portabilityState([KEY_B]);
    const bundle = portabilityBundle();
    const before = stateSnapshot(state);
    const command: Command = { kind: 'drop', itemId: KEY_B };
    const handler = table.getCommandHandler(command);
    if (!handler) {
      throw new Error(
        'getCommandHandler must return a handler for drop (application-and-ui.md §5.2)',
      );
    }

    const effects = handler(command, makeTurnContext({ state, bundle }));

    expect(effects).toEqual([
      {
        kind: 'transfer-item',
        itemId: KEY_B,
        fromOwnerId: 'player',
        toOwnerId: START_ROOM,
      },
      { kind: 'message', text: 'Dropped.' },
    ]);
    expect(stateSnapshot(state)).toBe(before);
  });
});

// parser-prose-surface.md §4: the nudge only fires when the PUT path can
// succeed.
describe('parser prose surface slice 3: nudge preconditions', () => {
  const USE_REFUSAL = 'That does not fit the mechanism here.';
  const SERVANTS_HALL = 'room-servants-hall';
  const CARTRIDGE_ID = 'item-comic-sans-cartridge';
  const CHUTE_ID = 'item-rubbish-chute';

  // The rubbish chute carries the engine's destructive PUT rows: a destructive
  // row consumes the item, so it refuses an uncarried one before any transfer.
  function chuteBundle(): ContentBundle {
    return {
      ...makeParserBundle(),
      items: catalogueOf([
        {
          id: CARTRIDGE_ID,
          name: 'comic sans cartridge',
          aliases: scopedAliases('cursed cartridge'),
          portable: true,
          description: 'A warm, humming cartridge in a paper sleeve.',
          initialRoom: SERVANTS_HALL,
        },
        {
          id: CHUTE_ID,
          name: 'rubbish chute',
          aliases: scopedAliases('chute'),
          portable: false,
          description: 'A square hatch in the far wall.',
          initialRoom: SERVANTS_HALL,
        },
      ]),
    };
  }

  // The cartridge lies in the room, not in the player's inventory.
  function chuteState(): GameState {
    return makeParserState({
      player: {
        position: {
          worldId: 'world-stub',
          areaId: 'area-stub',
          roomId: SERVANTS_HALL,
        },
        inventory: [],
        lives: 3,
      },
      rooms: { [SERVANTS_HALL]: { inventory: [CARTRIDGE_ID, CHUTE_ID] } },
      flags: {},
    });
  }

  it('P-27: a destructive PUT row with an uncarried item emits no nudge and keeps the refusal', async () => {
    const table = await loadVerbTable();
    const state = chuteState();
    const before = stateSnapshot(state);
    const command: Command = {
      kind: 'use',
      itemId: CARTRIDGE_ID,
      targetId: CHUTE_ID,
    };
    const handler = table.getCommandHandler(command);
    if (!handler) {
      throw new Error(
        'getCommandHandler must return a handler for use (application-and-ui.md §5.1)',
      );
    }

    const effects = handler(
      command,
      makeTurnContext({ state, bundle: chuteBundle() }),
    );

    expect(effects).toEqual([{ kind: 'message', text: USE_REFUSAL }]);
    expect(stateSnapshot(state)).toBe(before);
  });
});
