// CO-2: the natural `unlock <target> with <item>` order is refused, and the
// refusal must print the exact working command with both authored names
// verbatim (plan Open issues CO-2; application-and-ui.md §5.2). The bundle and
// state are in memory; no authored YAML, real storage, clock, Math.random,
// network or file system is used.
import { describe, expect, it } from 'vitest';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import type { Command } from '../../src/core/commands/Command';
import { getCommandHandler } from '../../src/core/commands/verbs/index';
import type { Effect } from '../../src/core/effects/Effect';
import type { GameState } from '../../src/core/GameState';
import { scopedAliases } from '../fixtures/aliases';
import { contextFor } from '../fixtures/putSeam';
import {
  SERVANTS_HALL_ID,
  chuteBundle,
  chuteState,
} from '../fixtures/rubbishChute';
import { stateSnapshot } from '../fixtures/targetedPuts';

const LOCK_ID = 'item-wardrobe-cabinet';
const LOCK_NAME = 'wardrobe cabinet';
const KEY_ID = 'item-brass-key';
const KEY_NAME = 'brass key';

function item(
  id: string,
  name: string,
  overrides: Partial<ItemDefinition> = {},
): ItemDefinition {
  return {
    id,
    name,
    aliases: scopedAliases(name),
    portable: true,
    description: `A ${name}.`,
    initialRoom: SERVANTS_HALL_ID,
    ...overrides,
  };
}

interface UnlockScene {
  readonly state: GameState;
  readonly bundle: ContentBundle;
}

function scene(
  items: readonly ItemDefinition[],
  inventory: readonly string[],
  roomInventory: Readonly<Record<string, readonly string[]>> = {},
): UnlockScene {
  return {
    state: chuteState({ inventory, roomInventory }),
    bundle: chuteBundle({ items }),
  };
}

function runUnlock(
  unlockScene: UnlockScene,
  itemId: string,
  targetId: string,
): readonly Effect[] {
  const command: Command = { kind: 'unlock', itemId, targetId };
  const handler = getCommandHandler(command);
  expect(handler, 'unlock must have a verb handler').toBeTypeOf('function');
  return (
    handler?.(
      command,
      contextFor(unlockScene.state, unlockScene.bundle, command),
    ) ?? []
  );
}

function messages(effects: readonly Effect[]): readonly string[] {
  return effects.flatMap((effect) =>
    effect.kind === 'message' ? [effect.text] : [],
  );
}

describe('CO-2 unlock working command', () => {
  it('CO-2: naming the lock first refuses and prints the exact working command', () => {
    const lock = item(LOCK_ID, LOCK_NAME, { portable: false });
    const key = item(KEY_ID, KEY_NAME);
    const unlockScene = scene([lock, key], [KEY_ID], {
      [SERVANTS_HALL_ID]: [LOCK_ID],
    });
    const before = stateSnapshot(unlockScene.state);

    const effects = runUnlock(unlockScene, LOCK_ID, KEY_ID);
    const text = messages(effects).join(' ');

    expect(text).toContain(`unlock ${KEY_NAME} with ${LOCK_NAME}`);
    expect(text, 'the existing in-voice explanation stays').toContain(
      'stays in place',
    );
    expect(effects.filter((effect) => effect.kind === 'set-flag')).toEqual([]);
    expect(unlockScene.state.flags[`unlocked:${LOCK_ID}`]).not.toBe(true);
    expect(stateSnapshot(unlockScene.state)).toBe(before);
  });

  it('CO-2: a key not carried is told to take it before the working command', () => {
    const lock = item(LOCK_ID, LOCK_NAME, { portable: false });
    const key = item(KEY_ID, KEY_NAME);
    const unlockScene = scene([lock, key], [], {
      [SERVANTS_HALL_ID]: [LOCK_ID, KEY_ID],
    });
    const before = stateSnapshot(unlockScene.state);

    const effects = runUnlock(unlockScene, LOCK_ID, KEY_ID);
    const text = messages(effects).join(' ');

    expect(text).toContain(
      `Take the ${KEY_NAME} first, then type: unlock ${KEY_NAME} with ${LOCK_NAME}.`,
    );
    expect(effects.filter((effect) => effect.kind === 'set-flag')).toEqual([]);
    expect(unlockScene.state.flags[`unlocked:${LOCK_ID}`]).not.toBe(true);
    expect(stateSnapshot(unlockScene.state)).toBe(before);
  });

  it('CO-2: a wrong key on a declared unlockedBy still names the declared keys', () => {
    const DECLARED_KEY_ID = 'item-declared-key';
    const DECLARED_KEY_NAME = 'declared key';
    const WRONG_KEY_ID = 'item-wrong-key';
    const target = item(LOCK_ID, LOCK_NAME, {
      unlockedBy: [DECLARED_KEY_ID],
    });
    const unlockScene = scene(
      [
        target,
        item(DECLARED_KEY_ID, DECLARED_KEY_NAME),
        item(WRONG_KEY_ID, 'wrong key'),
      ],
      [WRONG_KEY_ID],
      { [SERVANTS_HALL_ID]: [LOCK_ID, DECLARED_KEY_ID] },
    );

    const text = messages(runUnlock(unlockScene, WRONG_KEY_ID, LOCK_ID)).join(
      ' ',
    );

    expect(text).toContain('only turns for');
    expect(text).toContain(DECLARED_KEY_NAME);
  });
});
