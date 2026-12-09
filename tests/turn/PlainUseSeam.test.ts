// Red-first acceptance for the plain-`use` seam (slice w7-followups; rows
// W7F-04, W7F-05, W7F-06 and W7F-10). The seam sits at the end of
// useInteraction() (src/core/commands/InteractionRules.ts L310): a bare
// `use <item>` whose item carries card `useText` and that matches no targeted
// row, no AUTHORED_USES row and no USE_INTERACTIONS row speaks
// `useText.success`; every matched-but-declined row keeps the fixed refusal.
// The engine-constant bell and dial rows are driven through the local fixtures
// in tests/fixtures/useSeamFixtures.ts. Every collaborator is injected: the
// bundle, state, command and FakeRandom. No authored YAML, real storage, wall
// clock, Math.random, network or production file is used.

import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import { useInteraction } from '../../src/core/commands/InteractionRules';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { Command } from '../../src/core/commands/Command';
import type { Effect } from '../../src/core/effects/Effect';
import type { GameState } from '../../src/core/GameState';
import type { TurnContext } from '../../src/core/TurnContext';
import { loadVerbTable, type VerbTableLike } from '../fixtures/parser';
import { FakeRandom } from '../fixtures/persistence';
import { stateSnapshot } from '../fixtures/wardW7Infrastructure';
import {
  BELL_DESCRIPTION,
  BELL_ID,
  BELL_ROOM_ID,
  bellItem,
  CRYSTAL_ID,
  CRYSTAL_SUCCESS,
  crystalItem,
  DIAL_BLOCKED,
  DIAL_ID,
  DIAL_ROOM_ID,
  DIAL_SUCCESS,
  dialItem,
  dialPrerequisiteFlags,
  PEBBLE_ID,
  pebbleItem,
  PRISM_ID,
  PRISM_SUCCESS,
  prismItem,
  USE_SEAM_ROOM_ID,
  useSeamBundle,
  useSeamState,
} from '../fixtures/useSeamFixtures';
import { generatedScenery, withRoomScenery } from '../fixtures/scenery';

// Pinned once: the fixed refusal the handler emits when the seam contributes
// nothing. Stated in no design document (branch matrix Gaps 3); the row pins
// current engine behaviour.
const REFUSAL = 'That does not fit the mechanism here.';

type UseCommand = Extract<TurnContext['command'], { kind: 'use' }>;

function expectUseCommand(command: Command): UseCommand {
  if (command.kind !== 'use') {
    throw new Error(`expected a resolved use command, got '${command.kind}'`);
  }
  return command;
}

function useCommandFrom(
  raw: string,
  state: GameState,
  bundle: ContentBundle,
): UseCommand {
  return expectUseCommand(resolveGameCommand(raw, state, bundle));
}

function useContext(
  command: UseCommand,
  state: GameState,
  bundle: ContentBundle,
): TurnContext {
  return {
    turn: state.turn,
    state,
    bundle,
    random: new FakeRandom([0]),
    command,
  };
}

// Canonical path: resolve the phrase, run the registered verb handler. The
// harness guard keeps a red failure on the seam, not on the parser.
function handleUse(
  table: VerbTableLike,
  raw: string,
  state: GameState,
  bundle: ContentBundle,
): readonly Effect[] {
  const command = useCommandFrom(raw, state, bundle);
  const handler = table.getCommandHandler(command);
  expect(handler, `'${raw}' must have a verb handler`).toBeTypeOf('function');
  return handler?.(command, useContext(command, state, bundle)) ?? [];
}

describe('plain-use seam — bare use falls through to useText (content-toolchain.md §2/§5; application-and-ui.md §5.2)', () => {
  it('W7F-04: a bare use of an item carrying useText speaks the success prose exactly once and changes nothing', async () => {
    const table = await loadVerbTable();
    const state = useSeamState({
      roomId: USE_SEAM_ROOM_ID,
      inventory: [CRYSTAL_ID],
    });
    const bundle = useSeamBundle([crystalItem()]);
    const before = stateSnapshot(state);
    const command = useCommandFrom('use practice crystal', state, bundle);
    // Harness guard: the phrase is the bare form with no target.
    expect(
      command.targetId,
      `'use practice crystal' must be bare`,
    ).toBeUndefined();

    const effects = handleUse(table, 'use practice crystal', state, bundle);

    expect(effects).toEqual([{ kind: 'message', text: CRYSTAL_SUCCESS }]);
    expect(
      effects.filter((effect) => effect.kind === 'set-flag'),
      'the seam must not set a flag',
    ).toEqual([]);
    expect(stateSnapshot(state)).toBe(before);

    // Seam boundary: useInteraction itself returns exactly the success
    // message; the handler emits it unchanged.
    expect(useInteraction(command, useContext(command, state, bundle))).toEqual(
      [{ kind: 'message', text: CRYSTAL_SUCCESS }],
    );
  });

  it('W7F-04: a bare use still reaches the fallback when the item carries targetedUses rows for other targets and changes nothing', async () => {
    // W7F-04 sub-case, pinned for docs-review finding 3 (slice w7-followups),
    // quoting application-and-ui.md §5.2 (L616-623): "The condition is which
    // rows match the command as given, not the item's shape: an item whose
    // `targetedUses` rows address other targets still reaches the fallback
    // when none of them matches." targetedUseEffects() returns undefined for
    // a bare use because targetId is undefined (InteractionRules.ts L284), so
    // neither the other-room row nor the same-room other-target row matches
    // and useText.success speaks through the plain-use fallback.
    const table = await loadVerbTable();
    const state = useSeamState({
      roomId: USE_SEAM_ROOM_ID,
      inventory: [PRISM_ID],
    });
    const bundle = useSeamBundle([prismItem()]);
    const before = stateSnapshot(state);
    const command = useCommandFrom('use practice prism', state, bundle);
    // Harness guard: the phrase resolved to the prism with no target.
    expect(command).toEqual({ kind: 'use', itemId: PRISM_ID });
    expect(
      command.targetId,
      `'use practice prism' must be bare`,
    ).toBeUndefined();

    const effects = handleUse(table, 'use practice prism', state, bundle);

    expect(effects).toEqual([{ kind: 'message', text: PRISM_SUCCESS }]);
    expect(
      effects.filter((effect) => effect.kind === 'set-flag'),
      'the fallback must not set a flag',
    ).toEqual([]);
    expect(stateSnapshot(state)).toBe(before);

    // Seam boundary: useInteraction itself returns exactly the success
    // message; the handler emits it unchanged.
    expect(useInteraction(command, useContext(command, state, bundle))).toEqual(
      [{ kind: 'message', text: PRISM_SUCCESS }],
    );
  });

  it('W7F-05: a bare use of an item without useText keeps the fixed refusal and changes nothing', async () => {
    const table = await loadVerbTable();
    const state = useSeamState({
      roomId: USE_SEAM_ROOM_ID,
      inventory: [PEBBLE_ID],
    });
    const bundle = useSeamBundle([pebbleItem()]);
    const before = stateSnapshot(state);
    const command = useCommandFrom('use plain pebble', state, bundle);

    // The seam is a no-useText no-op: useInteraction contributes nothing.
    expect(
      useInteraction(command, useContext(command, state, bundle)),
    ).toBeUndefined();

    const effects = handleUse(table, 'use plain pebble', state, bundle);

    expect(effects).toEqual([{ kind: 'message', text: REFUSAL }]);
    expect(
      effects.filter((effect) => effect.kind === 'set-flag'),
      'the refusal must not set a flag',
    ).toEqual([]);
    expect(stateSnapshot(state)).toBe(before);
  });

  it('W7F-05: a bare use whose phrase resolves to a scenery id keeps the fixed refusal and changes nothing', async () => {
    // W7F-05 sub-case (refusal preserved — the seam does not widen), pinned
    // for code-reviewer finding 2 (slice w7-followups): the phrase resolves
    // to the room-scoped scenery 'scenery-arrival-register' declared on the
    // room-arrival card, so bundle.items.getById misses inside
    // useInteraction's plain-use fallback and the handler's fixed refusal
    // stands.
    const table = await loadVerbTable();
    const state = useSeamState({ roomId: 'room-arrival' });
    const bundle = withRoomScenery(useSeamBundle([]), 'room-arrival', [
      generatedScenery('scenery-arrival-register'),
    ]);
    const before = stateSnapshot(state);
    const command = useCommandFrom('use register', state, bundle);
    // Harness guard: the phrase resolved to the scenery id, not an item.
    expect(command).toEqual({
      kind: 'use',
      itemId: 'scenery-arrival-register',
    });

    expect(
      useInteraction(command, useContext(command, state, bundle)),
    ).toBeUndefined();

    const effects = handleUse(table, 'use register', state, bundle);
    expect(effects).toEqual([{ kind: 'message', text: REFUSAL }]);
    expect(
      effects.filter((effect) => effect.kind === 'set-flag'),
      'the refusal must not set a flag',
    ).toEqual([]);
    expect(stateSnapshot(state)).toBe(before);
  });
});

describe('plain-use seam — a matched authored row owns the response (application-and-ui.md §5.2)', () => {
  it('W7F-06 (a): a matched authored-use row with unmet prerequisites speaks exactly the blocked prose and changes nothing', async () => {
    const table = await loadVerbTable();
    const state = useSeamState({
      roomId: DIAL_ROOM_ID,
      roomInventory: [DIAL_ID],
      flags: dialPrerequisiteFlags(['kofi-operation-recovered']),
    });
    const bundle = useSeamBundle([
      dialItem({ success: DIAL_SUCCESS, blocked: DIAL_BLOCKED }),
    ]);
    const before = stateSnapshot(state);

    const effects = handleUse(table, 'use assistance dial', state, bundle);

    expect(effects).toEqual([{ kind: 'message', text: DIAL_BLOCKED }]);
    expect(
      effects.filter((effect) => effect.kind === 'set-flag'),
      'a declined row must not set the dial flag',
    ).toEqual([]);
    expect(stateSnapshot(state)).toBe(before);
  });

  it('W7F-06 (b): a declined authored-use row without blocked prose keeps the fixed refusal — the useText fallback must not fire', async () => {
    // W7F-06(b) guard for the W7F-04 seam: the plain-use fallback fires only
    // when NO AUTHORED_USES row matched. A row that matched but was declined
    // for unmet prerequisites contributes no authored effect
    // (authoredUseEffects() returns undefined), that undefined must keep
    // flowing to the fixed refusal, and the item's useText.success must stay
    // silent. AUTHORED_USES is a const engine table, so the case drives the
    // real dial row (engine-constant itemId and roomId) with a local dial
    // item variant that carries useText.success but no blocked prose.
    const table = await loadVerbTable();
    const state = useSeamState({
      roomId: DIAL_ROOM_ID,
      roomInventory: [DIAL_ID],
      flags: dialPrerequisiteFlags(['kofi-operation-recovered']),
    });
    const bundle = useSeamBundle([dialItem({ success: DIAL_SUCCESS })]);
    const before = stateSnapshot(state);
    const command = useCommandFrom('use assistance dial', state, bundle);

    expect(
      useInteraction(command, useContext(command, state, bundle)),
    ).toBeUndefined();

    const effects = handleUse(table, 'use assistance dial', state, bundle);

    expect(effects).toEqual([{ kind: 'message', text: REFUSAL }]);
    expect(
      effects.filter((effect) => effect.kind === 'set-flag'),
      'a declined row must not set the dial flag',
    ).toEqual([]);
    expect(stateSnapshot(state)).toBe(before);
  });

  it('W7F-10: bare use of the practice bell speaks its description through the engine-constant authored row and sets no flag', async () => {
    // The AUTHORED_USES bell row (interactionTables.ts L88-91) matches the
    // engine-constant itemId and roomId; the current card shape has no
    // useText, so the row speaks the item's description. Once the card gains
    // useText the same row emits useText.success through the existing success
    // branch — that flip is content-side work. This pin holds the no-useText
    // branch of the real row, and the plain-use fallback stays out of the
    // path because the row matches (W7F-06).
    const table = await loadVerbTable();
    const state = useSeamState({
      roomId: BELL_ROOM_ID,
      roomInventory: [BELL_ID],
    });
    const bundle = useSeamBundle([bellItem()]);
    const before = stateSnapshot(state);

    const effects = handleUse(table, 'use practice bell', state, bundle);

    expect(effects).toEqual([{ kind: 'message', text: BELL_DESCRIPTION }]);
    expect(stateSnapshot(state)).toBe(before);
  });
});
