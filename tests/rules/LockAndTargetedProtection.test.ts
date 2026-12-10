// CO-5: isItemRequiredByUnsolvedPuzzle also protects lock keys of visited,
// not-unlocked fixtures and pending flag-setting targetedPuts row items, except
// the intended put (plan Open issues CO-5; puzzles.md §2;
// application-and-ui.md §5.1/§5.2). A targeted-pair row protects only while it
// sets at least one flag and none of those flags is set yet, so a message-only
// row contributes nothing.
// Every card, state and command is an in-memory fixture; no authored YAML,
// real storage, clock, Math.random, network or file system is used.
import { describe, expect, it } from 'vitest';
import type { Command } from '../../src/core/commands/Command';
import {
  isItemRequiredByUnsolvedPuzzle,
  PROTECTED_ITEM_REFUSAL,
} from '../../src/core/commands/PuzzleItemProtection';
import type { TargetedPut } from '../../src/content/ItemDefinition';
import { contextFor, putEffects } from '../fixtures/putSeam';
import { ENTRANCE_HALL_ID, SERVANTS_HALL_ID } from '../fixtures/rubbishChute';
import {
  flagEffect,
  flagPuzzle,
  messageEffect,
  putItem,
  putRow,
  putScene,
  targetItem,
  type PutScene,
} from '../fixtures/targetedPuts';

function isRequired(
  scene: PutScene,
  command: Command,
  itemId: string,
): boolean {
  return isItemRequiredByUnsolvedPuzzle(
    contextFor(scene.state, scene.bundle, command),
    itemId,
  );
}

const LOCK_ID = 'item-practice-cabinet';
const LOCK_NAME = 'practice cabinet';
const KEY_ID = 'item-practice-key';
const KEY_NAME = 'practice key';
const GIVE_KEY: Command = { kind: 'give', actorId: 'npc-1', itemId: KEY_ID };

interface LockSceneOptions {
  readonly unlocked?: boolean;
  readonly roomId?: string;
}

// The cabinet stands in the servants' hall and the practice key is carried.
function lockScene(options: LockSceneOptions = {}): PutScene {
  return putScene({
    target: targetItem([], {
      id: LOCK_ID,
      name: LOCK_NAME,
      portable: false,
      unlockedBy: [KEY_ID],
    }),
    items: [putItem({ id: KEY_ID, name: KEY_NAME })],
    inventory: [KEY_ID],
    ...(options.roomId !== undefined && { roomId: options.roomId }),
    ...(options.unlocked === true && {
      flags: { [`unlocked:${LOCK_ID}`]: true },
    }),
  });
}

describe('CO-5 lock-key protection', () => {
  it('CO-5: a lock key of a visited, not-unlocked fixture is protected', () => {
    expect(isRequired(lockScene(), GIVE_KEY, KEY_ID)).toBe(true);
  });

  it('CO-5: a lock key is released once the fixture unlocked flag is true', () => {
    expect(isRequired(lockScene({ unlocked: true }), GIVE_KEY, KEY_ID)).toBe(
      false,
    );
  });

  it('CO-5: a lock key in an unvisited room is not protected', () => {
    expect(
      isRequired(lockScene({ roomId: ENTRANCE_HALL_ID }), GIVE_KEY, KEY_ID),
    ).toBe(false);
  });
});

const HAT_ID = 'item-striped-hat';
const HAT_NAME = 'striped hat';
const BAND_ID = 'item-hat-band';
const BAND_NAME = 'hat band';
const BAND_FLAG = 'hat-band-needed';
const BAND_MESSAGE = 'The hat takes the band.';
const BIN_ID = 'item-spare-bin';
const BIN_NAME = 'spare bin';

const GIVE_BAND: Command = { kind: 'give', actorId: 'npc-1', itemId: BAND_ID };
const PUT_BAND_ELSEWHERE: Command = {
  kind: 'put',
  itemId: BAND_ID,
  targetId: BIN_ID,
};
const PUT_BAND_ON_HAT: Command = {
  kind: 'put',
  itemId: BAND_ID,
  targetId: HAT_ID,
};

// A pending targeted-pair row: it sets a flag that is not set in the scene.
function bandRow(): TargetedPut {
  return putRow({
    itemId: BAND_ID,
    effects: [flagEffect(BAND_FLAG)],
  });
}

// The hat is a fixture in the visited servants' hall and declares put rows; the
// band and the spare bin are carried or visible there.
function hatScene(
  rows: readonly TargetedPut[],
  flags?: Readonly<Record<string, boolean>>,
): PutScene {
  return putScene({
    target: targetItem(rows, { id: HAT_ID, name: HAT_NAME }),
    items: [
      putItem({ id: BAND_ID, name: BAND_NAME }),
      putItem({ id: BIN_ID, name: BIN_NAME }),
    ],
    inventory: [BAND_ID],
    roomInventory: { [SERVANTS_HALL_ID]: [HAT_ID, BIN_ID] },
    ...(flags !== undefined && { flags }),
  });
}

describe('CO-5 targeted-pair ingredient protection', () => {
  it('CO-5: a flag-setting row item is protected for give while its flag is unset', () => {
    const scene = hatScene([bandRow()]);

    expect(isRequired(scene, GIVE_BAND, BAND_ID)).toBe(true);
  });

  it('CO-5: a flag-setting row item is protected for a put elsewhere while its flag is unset', () => {
    const scene = hatScene([bandRow()]);

    expect(isRequired(scene, PUT_BAND_ELSEWHERE, BAND_ID)).toBe(true);
  });

  it('CO-5: a flag-setting row item is released once its flag is set', () => {
    const scene = hatScene([bandRow()], { [BAND_FLAG]: true });

    expect(isRequired(scene, GIVE_BAND, BAND_ID)).toBe(false);
  });

  it('CO-5: a message-only row item is not protected for give', () => {
    const scene = hatScene([
      putRow({ itemId: BAND_ID, effects: [messageEffect(BAND_MESSAGE)] }),
    ]);

    expect(isRequired(scene, GIVE_BAND, BAND_ID)).toBe(false);
  });

  it('CO-5: the intended put of a flag-setting row item into its target is allowed', () => {
    const scene = hatScene([bandRow()]);

    expect(isRequired(scene, PUT_BAND_ON_HAT, BAND_ID)).toBe(false);
  });

  it('CO-5: putRefusal refuses a flag-setting targeted-pair ingredient put elsewhere', () => {
    const scene = hatScene([bandRow()]);

    expect(putEffects(scene.state, scene.bundle, BAND_ID, BIN_ID)).toEqual([
      { kind: 'message', text: PROTECTED_ITEM_REFUSAL },
    ]);
  });
});

const RELIC_ID = 'item-relic';
const RELIC_FLAG = 'relic-needed';
const SHRINE_ID = 'item-shrine';

describe('CO-5 existing protection guard', () => {
  it('CO-5: existing puzzle-derived protection is unchanged', () => {
    const relic = putItem({
      id: RELIC_ID,
      name: 'relic',
      targetedUses: [
        {
          targetId: SHRINE_ID,
          roomId: SERVANTS_HALL_ID,
          effects: [flagEffect(RELIC_FLAG)],
        },
      ],
    });
    const scene = putScene({
      target: targetItem([]),
      items: [relic],
      puzzleDefinitions: [flagPuzzle('puzzle-relic', RELIC_FLAG)],
    });

    expect(
      isRequired(
        scene,
        { kind: 'give', actorId: 'npc-1', itemId: RELIC_ID },
        RELIC_ID,
      ),
    ).toBe(true);
  });
});
