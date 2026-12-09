// Red-first regression tests for finding W7-10: `open` on a visible target
// that is neither a door nor a container must answer with that target's
// ordinary description and write no flag (application-and-ui.md §5.1: an
// invalid attempt emits a friendly in-voice message and leaves state
// unchanged). Deterministic in-memory parser fixtures only.

import { describe, expect, it } from 'vitest';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import type { Command } from '../../src/core/commands/Command';
import type { Effect } from '../../src/core/effects/Effect';
import type { GameState, GameStateDto } from '../../src/core/GameState';
import {
  START_ROOM,
  loadVerbTable,
  makeParserBundle,
  makeParserState,
  makeTurnContext,
} from '../fixtures/parser';
import { scopedAliases } from '../fixtures/aliases';
import { catalogueOf } from '../fixtures/persistence';

const KETTLE_ID = 'item-kettle';
const KETTLE_DESCRIPTION = 'A blackened brass kettle, dented on one side.';
const DOOR_ID = 'item-practice-door';
const CABINET_ID = 'item-practice-cabinet';
const BLOCK_ID = 'item-practice-block';

const KETTLE: ItemDefinition = {
  id: KETTLE_ID,
  name: 'kettle',
  aliases: scopedAliases('kettle', 'brass kettle'),
  portable: false,
  description: KETTLE_DESCRIPTION,
  initialRoom: START_ROOM,
};

const DOOR: ItemDefinition = {
  id: DOOR_ID,
  name: 'practice door',
  aliases: scopedAliases('practice door'),
  portable: false,
  description: 'A practice door.',
  initialRoom: START_ROOM,
};

const CABINET: ItemDefinition = {
  id: CABINET_ID,
  name: 'practice cabinet',
  aliases: scopedAliases('practice cabinet'),
  portable: false,
  description: 'A practice cabinet.',
  initialRoom: START_ROOM,
};

const BLOCK: ItemDefinition = {
  id: BLOCK_ID,
  name: 'practice block',
  aliases: scopedAliases('practice block'),
  portable: true,
  description: 'A practice block.',
  initialRoom: CABINET_ID,
};

function bundleWith(items: readonly ItemDefinition[]): ContentBundle {
  return { ...makeParserBundle(), items: catalogueOf(items) };
}

interface StateOptions {
  readonly roomInventory: readonly string[];
  readonly flags?: Readonly<Record<string, boolean>>;
  readonly contents?: Readonly<Record<string, readonly string[]>>;
}

function stateFor(options: StateOptions): GameState {
  const rooms: GameStateDto['rooms'] = {
    [START_ROOM]: { inventory: options.roomInventory },
    ...Object.fromEntries(
      Object.entries(options.contents ?? {}).map(([ownerId, inventory]) => [
        ownerId,
        { inventory },
      ]),
    ),
  };
  return makeParserState({
    player: {
      position: {
        worldId: 'world-stub',
        areaId: 'area-stub',
        roomId: START_ROOM,
      },
      inventory: [],
      lives: 3,
    },
    rooms,
    flags: options.flags ?? {},
  });
}

async function runVerb(
  command: Command,
  state: GameState,
  bundle: ContentBundle,
): Promise<readonly Effect[]> {
  const table = await loadVerbTable();
  const handler = table.getCommandHandler(command);
  if (!handler) {
    throw new Error(
      `getCommandHandler must return a handler for ${command.kind} (application-and-ui.md §5.1)`,
    );
  }
  return handler(command, makeTurnContext({ state, bundle, command }));
}

function messageTexts(effects: readonly Effect[]): readonly string[] {
  return effects
    .filter(
      (effect): effect is Extract<Effect, { kind: 'message' }> =>
        effect.kind === 'message',
    )
    .map((effect) => effect.text);
}

describe('open on a target that is not openable (application-and-ui.md §5.1)', () => {
  it('W7-10: opening a kettle fixture answers with its description and writes no flag', async () => {
    const state = stateFor({ roomInventory: [KETTLE_ID] });

    const effects = await runVerb(
      { kind: 'open', targetId: KETTLE_ID },
      state,
      bundleWith([KETTLE]),
    );

    expect(messageTexts(effects)).toEqual([KETTLE_DESCRIPTION]);
    expect(effects.some((effect) => effect.kind === 'set-flag')).toBe(false);
  });

  it('W7-10 control: a locked door-shaped target still answers "It is locked." and writes no flag', async () => {
    const state = stateFor({
      roomInventory: [DOOR_ID],
      flags: { [`door-unlocked:${DOOR_ID}`]: false },
    });

    const effects = await runVerb(
      { kind: 'open', targetId: DOOR_ID },
      state,
      bundleWith([DOOR]),
    );

    expect(messageTexts(effects)).toEqual(['It is locked.']);
    expect(effects.some((effect) => effect.kind === 'set-flag')).toBe(false);
  });

  it('W7-10 control: an unlocked container fixture still opens and writes container-open true', async () => {
    const state = stateFor({
      roomInventory: [CABINET_ID],
      flags: { [`container-unlocked:${CABINET_ID}`]: true },
      contents: { [CABINET_ID]: [BLOCK_ID] },
    });

    const effects = await runVerb(
      { kind: 'open', targetId: CABINET_ID },
      state,
      bundleWith([CABINET, BLOCK]),
    );

    expect(effects).toContainEqual({
      kind: 'set-flag',
      flag: `container-open:${CABINET_ID}`,
      value: true,
    });
    expect(messageTexts(effects)).not.toContain('It is locked.');
  });
});
