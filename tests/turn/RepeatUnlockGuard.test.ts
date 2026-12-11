// Red-first acceptance for the repeat-unlock guard (slice w7-followups; rows
// W7F-01, W7F-02 and W7F-03). unlockHandler() (src/core/commands/verbs/
// index.ts L184) must refuse a repeat of an already-unlocked target with one
// fixed line and no state change, after its three existing gates keep their
// current fixed lines. The canonical unlock path is resolved through
// resolveGameCommand and the registered verb handler; the first unlock's
// effects are applied with the canonical EffectApplier so a repeat really sees
// the persisted flag. Every collaborator is injected: the bundle, state,
// command and FakeRandom. No authored YAML, real storage, wall clock,
// Math.random, network or production file is used.

import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import type { Command } from '../../src/core/commands/Command';
import type { Effect } from '../../src/core/effects/Effect';
import type { GameState } from '../../src/core/GameState';
import type { TurnContext } from '../../src/core/TurnContext';
import { loadVerbTable, type VerbTableLike } from '../fixtures/parser';
import {
  FakeRandom,
  catalogueOf,
  loadEffectApplier,
  makeRuntimeState,
  makeStateDto,
} from '../fixtures/persistence';
import {
  W7_AREA_ID,
  W7_CABINET_ID,
  W7_CABINET_NAME,
  W7_KEY_ID,
  W7_KEY_NAME,
  W7_ROOM_ID,
  W7_WORLD_ID,
  W7_UNLOCK_COMMAND,
  stateSnapshot,
  w7UnlockBundle,
  w7UnlockContext,
  w7UnlockState,
} from '../fixtures/wardW7Infrastructure';

// The authored praise line the repeat must NOT replay. Local fixture copy,
// distinct from the UnlockTextSeam pin so a failure names its own file.
const CABINET_UNLOCK_TEXT =
  'The cabinet door swings open onto its practice tray.';
// Pinned once: the fixed already-unlocked line the guard must emit. Locked
// code-lead design (branch matrix W7F-01); no doc states it yet.
const ALREADY_UNLOCKED = 'It is already unlocked.';
const UNLOCK_FLAG = `unlocked:${W7_CABINET_ID}`;
const BARE_PHRASE = 'unlock practice key practice cabinet';
const PREPOSITION_PHRASE = 'unlock practice key with practice cabinet';

// W7F-03 gate lines, derived from the fixture names exactly as the handler
// interpolates them.
const FIXTURE_NUDGE_TEXT = `The ${W7_CABINET_NAME} stays in place. Turn its lock with the ${W7_KEY_NAME} instead. Try: unlock ${W7_KEY_NAME} with ${W7_CABINET_NAME}.`;
const KEY_NOT_IN_HAND_TEXT = `You need the ${W7_KEY_NAME} in hand before it will turn in the ${W7_CABINET_NAME}.`;
const NOT_VISIBLE_TEXT = 'You cannot see that here.';

// The plausible but wrong order: the bolted-down cabinet offered as the key.
const WRONG_ORDER_COMMAND: Command = {
  kind: 'unlock',
  itemId: W7_CABINET_ID,
  targetId: W7_KEY_ID,
};

// Local variant of the ward cabinet carrying an authored unlockText, built
// with the established cast precedent (UnlockTextSeam.test.ts).
function cabinetWithUnlockText(unlockText: string): ItemDefinition {
  const cabinet = w7UnlockBundle().items.getById(W7_CABINET_ID);
  if (cabinet === undefined) {
    throw new Error('The ward fixture must contain the practice cabinet.');
  }
  const candidate: unknown = { ...cabinet, unlockText };
  return candidate as ItemDefinition;
}

function w7RepeatBundle(unlockText: string | undefined): ContentBundle {
  const base = w7UnlockBundle();
  const key = base.items.getById(W7_KEY_ID);
  if (key === undefined) {
    throw new Error('The ward fixture must contain the practice key.');
  }
  const cabinet =
    unlockText === undefined
      ? base.items.getById(W7_CABINET_ID)
      : cabinetWithUnlockText(unlockText);
  if (cabinet === undefined) {
    throw new Error('The ward fixture must contain the practice cabinet.');
  }
  return { ...base, items: catalogueOf([key, cabinet]) };
}

// Canonical path for one unlock turn: resolve the phrase, run the registered
// handler. The harness guard also proves both word orders resolve to the same
// command (the WR2-B2 preservation contract the repeat guard relies on).
async function resolveAndHandle(
  table: VerbTableLike,
  raw: string,
  state: GameState,
  bundle: ContentBundle,
): Promise<readonly Effect[]> {
  const command: Command = resolveGameCommand(raw, state, bundle);
  expect(
    command,
    `'${raw}' must resolve to the canonical unlock command`,
  ).toEqual(W7_UNLOCK_COMMAND);
  const context: TurnContext = { ...w7UnlockContext(state), command, bundle };
  const handler = table.getCommandHandler(command);
  expect(handler, `'${raw}' must have a verb handler`).toBeTypeOf('function');
  return handler?.(command, context) ?? [];
}

// Apply the canonical applier so returned effects really reach the state — the
// repeat guard reads the persisted flag, so the first unlock must be applied.
async function applyAll(
  state: GameState,
  effects: readonly Effect[],
): Promise<void> {
  const applier = await loadEffectApplier(state, {
    random: new FakeRandom([0]),
  });
  for (const effect of effects) applier.apply(effect);
}

describe('repeat-unlock guard — already-unlocked refusal (application-and-ui.md §5.1/§5.2)', () => {
  it('W7F-01: repeating an unlock speaks exactly the already-unlocked line — both word orders, authored praise not replayed, nothing set', async () => {
    const table = await loadVerbTable();
    const state = w7UnlockState(true);
    const bundle = w7RepeatBundle(CABINET_UNLOCK_TEXT);

    // First unlock: the praise line and exactly the unlock flag.
    const first = await resolveAndHandle(table, BARE_PHRASE, state, bundle);
    expect(first).toEqual([
      { kind: 'set-flag', flag: UNLOCK_FLAG, value: true },
      { kind: 'message', text: CABINET_UNLOCK_TEXT },
    ]);
    await applyAll(state, first);
    const afterFirst = stateSnapshot(state);

    // Repeat, same word order: one fixed line, no flag write, no praise.
    const repeat = await resolveAndHandle(table, BARE_PHRASE, state, bundle);
    expect(repeat).toEqual([{ kind: 'message', text: ALREADY_UNLOCKED }]);
    await applyAll(state, repeat);

    // Repeat through the other word order: same command, same guard.
    const repeatOtherOrder = await resolveAndHandle(
      table,
      PREPOSITION_PHRASE,
      state,
      bundle,
    );
    expect(repeatOtherOrder).toEqual([
      { kind: 'message', text: ALREADY_UNLOCKED },
    ]);
    await applyAll(state, repeatOtherOrder);

    expect(stateSnapshot(state), 'the repeats must change nothing').toBe(
      afterFirst,
    );
  });

  it('W7F-01: repeating an unlock of a target without unlockText also speaks exactly the already-unlocked line', async () => {
    const table = await loadVerbTable();
    const state = w7UnlockState(true);
    const bundle = w7RepeatBundle(undefined);

    // An absent flag keeps the first-unlock path (isUnlocked() reads true
    // only): the fixed fallback line and the unlock flag.
    const first = await resolveAndHandle(table, BARE_PHRASE, state, bundle);
    expect(first).toEqual([
      { kind: 'set-flag', flag: UNLOCK_FLAG, value: true },
      { kind: 'message', text: 'You unlock it.' },
    ]);
    await applyAll(state, first);
    const afterFirst = stateSnapshot(state);

    const repeat = await resolveAndHandle(
      table,
      PREPOSITION_PHRASE,
      state,
      bundle,
    );
    expect(repeat).toEqual([{ kind: 'message', text: ALREADY_UNLOCKED }]);
    await applyAll(state, repeat);

    expect(stateSnapshot(state), 'the repeat must change nothing').toBe(
      afterFirst,
    );
  });
});

describe('repeat-unlock guard — first unlock and gates preserved (application-and-ui.md §5.1/§5.2)', () => {
  it('W7F-02: the first unlock still sets exactly one unlock flag and one message — the authored praise through the preposition order', async () => {
    // W7UN-02/W7UN-03 pin the fallback copy for both word orders and UTS-01
    // pins the authored copy for the bare order; this pin adds the authored
    // copy through the preposition order, which no existing test covers.
    const table = await loadVerbTable();
    const state = w7UnlockState(true);
    const before = stateSnapshot(state);

    const first = await resolveAndHandle(
      table,
      PREPOSITION_PHRASE,
      state,
      w7RepeatBundle(CABINET_UNLOCK_TEXT),
    );

    expect(first).toEqual([
      { kind: 'set-flag', flag: UNLOCK_FLAG, value: true },
      { kind: 'message', text: CABINET_UNLOCK_TEXT },
    ]);
    expect(stateSnapshot(state), 'handlers never mutate state').toBe(before);
  });

  it('W7C-23 (W7F-03): the fixture-nudge gate keeps its fixed line and changes nothing', async () => {
    const table = await loadVerbTable();
    const state = w7UnlockState(true);
    const before = stateSnapshot(state);
    const raw = 'unlock practice cabinet with practice key';
    const command: Command = resolveGameCommand(raw, state, w7UnlockBundle());
    expect(
      command,
      `'${raw}' must resolve to the wrong-order unlock command`,
    ).toEqual(WRONG_ORDER_COMMAND);
    const context: TurnContext = { ...w7UnlockContext(state), command };
    const handler = table.getCommandHandler(command);
    expect(handler, 'unlock must have a verb handler').toBeTypeOf('function');

    const effects = handler?.(command, context) ?? [];

    expect(effects).toEqual([{ kind: 'message', text: FIXTURE_NUDGE_TEXT }]);
    expect(stateSnapshot(state)).toBe(before);
  });

  it('W7F-03: the key-not-in-hand gate keeps its fixed line and changes nothing', async () => {
    // The phrase cannot resolve a key that is nowhere in view, so the gate is
    // reached through the resolved command directly (WR2-B1 precedent).
    const table = await loadVerbTable();
    const state = w7UnlockState(false);
    const before = stateSnapshot(state);
    const context = w7UnlockContext(state);
    const handler = table.getCommandHandler(W7_UNLOCK_COMMAND);
    expect(handler, 'unlock must have a verb handler').toBeTypeOf('function');

    const effects = handler?.(W7_UNLOCK_COMMAND, context) ?? [];

    expect(effects).toEqual([{ kind: 'message', text: KEY_NOT_IN_HAND_TEXT }]);
    expect(stateSnapshot(state)).toBe(before);
  });

  it('W7F-03: the invisible-target gate keeps its fixed line and changes nothing', async () => {
    // The key is in hand but the cabinet stands in no inventory here, so the
    // phrase cannot resolve the target either: direct command (WR2-B1
    // precedent).
    const table = await loadVerbTable();
    const state = makeRuntimeState(
      makeStateDto({
        player: {
          position: {
            worldId: W7_WORLD_ID,
            areaId: W7_AREA_ID,
            roomId: W7_ROOM_ID,
          },
          inventory: [W7_KEY_ID],
          lives: 3,
        },
        rooms: { [W7_ROOM_ID]: { inventory: [] } },
        flags: {},
      }),
    );
    const before = stateSnapshot(state);
    const context: TurnContext = {
      ...w7UnlockContext(state),
      command: W7_UNLOCK_COMMAND,
      bundle: w7UnlockBundle(),
    };
    const handler = table.getCommandHandler(W7_UNLOCK_COMMAND);
    expect(handler, 'unlock must have a verb handler').toBeTypeOf('function');

    const effects = handler?.(W7_UNLOCK_COMMAND, context) ?? [];

    expect(effects).toEqual([{ kind: 'message', text: NOT_VISIBLE_TEXT }]);
    expect(stateSnapshot(state)).toBe(before);
  });
});
