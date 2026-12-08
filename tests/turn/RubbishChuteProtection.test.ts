// Real-card protection rows RC-PUT-12..19 for the rubbish-chute put seam
// (application-and-ui.md §5.1/§5.2; puzzles.md §2). The chute's wildcard row
// must refuse an item that an unsolved puzzle or an unvisited exit gate still
// needs, and destroy it once that gate is released. The real generated bundle
// is loaded through loadContent(); every other collaborator is injected, with
// no authored YAML, storage, clock, Math.random or network.
import { describe, expect, it } from 'vitest';
import { PROTECTED_ITEM_REFUSAL } from '../../src/core/commands/PuzzleItemProtection';
import type { Effect } from '../../src/core/effects/Effect';
import type { GameState, GameStateDto } from '../../src/core/GameState';
import type { ContentBundle } from '../../src/content/ContentBundle';
import { loadContent } from '../../src/content/index';
import { LOCAL_AREA_ID, LOCAL_WORLD_ID } from '../fixtures/localBundle';
import {
  applyEffects,
  chuteLine,
  isMessage,
  plainTextOf,
  putEffects,
} from '../fixtures/putSeam';
import { CARTRIDGE_ID, CHUTE_ID, chuteState } from '../fixtures/rubbishChute';

const BLACK_SEAL_ID = 'item-black-seal';
const SPILL_ID = 'item-spill';
const SNUFFER_ID = 'item-snuffer';
const COMPOUND_ROWS_PUZZLE_ID = 'puzzle-compound-rows';
const TESTIMONY_TABLE_PUZZLE_ID = 'puzzle-testimony-table';
const SIGIL_DOT_ID = 'item-sigil-dot';
const SIGIL_NEGATION_ID = 'item-sigil-negation';
const STAMP_NOTATION_PUZZLE_ID = 'puzzle-stamp-notation';
const PRESS_SYSTEM_PROMPT_PUZZLE_ID = 'puzzle-press-system-prompt';
const COMPOUND_ROWS_QUIZ_FLAG = 'quiz-passed:quiz-compound-rows';
const NOTATION_CABINET_ID = 'room-notation-cabinet';
const PROMPT_PRESS_ID = 'room-prompt-press';

function progressVisiting(
  ...roomIds: readonly string[]
): GameStateDto['progress'] {
  return [
    {
      worldId: LOCAL_WORLD_ID,
      areaId: LOCAL_AREA_ID,
      visitedRooms: roomIds,
      completedTopics: [],
      earnedScore: 0,
      maxScore: 0,
    },
  ];
}

// The exact refusal is the whole effect list, so no remove-item, change-lives
// or transfer-item can accompany it; applying it leaves world state unchanged.
function expectProtectedRefusal(
  state: GameState,
  bundle: ContentBundle,
  itemId: string,
  effects: readonly Effect[],
): void {
  expect(effects).toEqual([{ kind: 'message', text: PROTECTED_ITEM_REFUSAL }]);
  const inventory = [...state.player.inventory];
  const lives = state.player.lives;
  applyEffects(state, bundle, effects);
  expect(state.player.inventory).toEqual(inventory);
  expect(state.player.inventory).toContain(itemId);
  expect(state.player.lives).toBe(lives);
}

function expectDestroyedByWildcard(
  state: GameState,
  bundle: ContentBundle,
  itemId: string,
  effects: readonly Effect[],
): void {
  expect(effects.map((effect) => effect.kind)).toEqual([
    'remove-item',
    'message',
  ]);
  expect(effects).toContainEqual({ kind: 'remove-item', itemId });
  expect(effects.filter((effect) => effect.kind === 'transfer-item')).toEqual(
    [],
  );
  expect(
    effects.some(
      (effect) =>
        effect.kind === 'message' && effect.text === PROTECTED_ITEM_REFUSAL,
    ),
  ).toBe(false);
  expect(effects.filter(isMessage)).toEqual([
    { kind: 'message', text: chuteLine(bundle) },
  ]);
  applyEffects(state, bundle, effects);
  expect(state.player.inventory).not.toContain(itemId);
}

describe('indirect chute protection (real generated cards)', () => {
  it('RC-PUT-12: the chute refuses the black seal while the testimony table is unsolved', () => {
    const bundle = loadContent();
    const state = chuteState({ inventory: [BLACK_SEAL_ID] });

    const effects = putEffects(state, bundle, BLACK_SEAL_ID, CHUTE_ID);

    expectProtectedRefusal(state, bundle, BLACK_SEAL_ID, effects);
  });

  it('RC-PUT-13: the chute refuses the spill while the compound rows are unsolved', () => {
    const bundle = loadContent();
    const state = chuteState({ inventory: [SPILL_ID] });

    const effects = putEffects(state, bundle, SPILL_ID, CHUTE_ID);

    expectProtectedRefusal(state, bundle, SPILL_ID, effects);
  });

  it('RC-PUT-14: the chute refuses the snuffer while the compound rows are unsolved', () => {
    const bundle = loadContent();
    const state = chuteState({ inventory: [SNUFFER_ID] });

    const effects = putEffects(state, bundle, SNUFFER_ID, CHUTE_ID);

    expectProtectedRefusal(state, bundle, SNUFFER_ID, effects);
  });

  it('RC-PUT-15: the cartridge reward row still wins over the wildcard row and is not refused', () => {
    const bundle = loadContent();
    const state = chuteState({ inventory: [CARTRIDGE_ID], lives: 3 });

    const effects = putEffects(state, bundle, CARTRIDGE_ID, CHUTE_ID);

    expect(effects.map((effect) => effect.kind)).toEqual([
      'change-lives',
      'remove-item',
      'message',
    ]);
    expect(
      effects.find((effect) => effect.kind === 'change-lives'),
    ).toMatchObject({ delta: 1 });
    expect(effects.filter((effect) => effect.kind === 'transfer-item')).toEqual(
      [],
    );
    // TP-MIG-03: the real cartridge card's success line is what is spoken.
    // CT-ITEM type flip: interactionText.success becomes ConditionalText in
    // S4; extract plain-or-default (the card is a plain string today).
    const cartridgeLine = plainTextOf(
      bundle.items.getById(CARTRIDGE_ID)?.interactionText?.success,
    );
    expect(
      cartridgeLine,
      'the real cartridge card must carry interactionText.success',
    ).toBeTypeOf('string');
    expect(effects.filter(isMessage)).toEqual([
      { kind: 'message', text: cartridgeLine },
    ]);
    applyEffects(state, bundle, effects);
    expect(state.player.lives).toBe(4);
    expect(state.player.inventory).not.toContain(CARTRIDGE_ID);
  });

  it('RC-PUT-16: solving the compound rows releases the spill and snuffer to the wildcard row', () => {
    const bundle = loadContent();
    for (const itemId of [SPILL_ID, SNUFFER_ID]) {
      const state = chuteState({
        inventory: [itemId],
        puzzles: { [COMPOUND_ROWS_PUZZLE_ID]: { phase: 'solved' } },
      });

      const effects = putEffects(state, bundle, itemId, CHUTE_ID);

      expectDestroyedByWildcard(state, bundle, itemId, effects);
    }
  });

  it('RC-PUT-17: solving the testimony table releases the black seal to the wildcard row', () => {
    const bundle = loadContent();
    const state = chuteState({
      inventory: [BLACK_SEAL_ID],
      puzzles: { [TESTIMONY_TABLE_PUZZLE_ID]: { phase: 'solved' } },
    });

    const effects = putEffects(state, bundle, BLACK_SEAL_ID, CHUTE_ID);

    expectDestroyedByWildcard(state, bundle, BLACK_SEAL_ID, effects);
  });

  // The two sigil gates into the notation cabinet and the prompt press: both
  // target rooms must count visited before the wildcard row can destroy a
  // sigil without cutting off the press room.
  it('RC-PUT-18: the chute refuses the sigil while the press-room exit is unvisited', () => {
    const bundle = loadContent();
    const state = chuteState({
      inventory: [SIGIL_DOT_ID],
      puzzles: { [STAMP_NOTATION_PUZZLE_ID]: { phase: 'solved' } },
    });

    const effects = putEffects(state, bundle, SIGIL_DOT_ID, CHUTE_ID);

    expectProtectedRefusal(state, bundle, SIGIL_DOT_ID, effects);
  });

  // Release needs the press puzzle solved as well as both room visits: the
  // press handle stays a needed producer in the press room until then.
  it('RC-PUT-19: visiting both gate rooms and solving the press puzzle releases the sigil to the wildcard row', () => {
    const bundle = loadContent();
    const state = chuteState({
      inventory: [SIGIL_DOT_ID],
      puzzles: {
        [STAMP_NOTATION_PUZZLE_ID]: { phase: 'solved' },
        [PRESS_SYSTEM_PROMPT_PUZZLE_ID]: { phase: 'solved' },
      },
      progress: progressVisiting(NOTATION_CABINET_ID, PROMPT_PRESS_ID),
    });

    const effects = putEffects(state, bundle, SIGIL_DOT_ID, CHUTE_ID);

    expectDestroyedByWildcard(state, bundle, SIGIL_DOT_ID, effects);
  });

  it('RC-PUT-20: the chute refuses the negation sigil while the win-gating quiz is unpassed', () => {
    const bundle = loadContent();
    const state = chuteState({
      inventory: [SIGIL_NEGATION_ID],
      puzzles: {
        [STAMP_NOTATION_PUZZLE_ID]: { phase: 'solved' },
        [PRESS_SYSTEM_PROMPT_PUZZLE_ID]: { phase: 'solved' },
      },
      progress: progressVisiting(NOTATION_CABINET_ID, PROMPT_PRESS_ID),
    });

    const effects = putEffects(state, bundle, SIGIL_NEGATION_ID, CHUTE_ID);

    expectProtectedRefusal(state, bundle, SIGIL_NEGATION_ID, effects);
  });

  it('RC-PUT-21: a passed win-gating quiz releases the negation sigil to the wildcard row', () => {
    const bundle = loadContent();
    const state = chuteState({
      inventory: [SIGIL_NEGATION_ID],
      flags: { [COMPOUND_ROWS_QUIZ_FLAG]: true },
      puzzles: {
        [STAMP_NOTATION_PUZZLE_ID]: { phase: 'solved' },
        [PRESS_SYSTEM_PROMPT_PUZZLE_ID]: { phase: 'solved' },
      },
      progress: progressVisiting(NOTATION_CABINET_ID, PROMPT_PRESS_ID),
    });

    const effects = putEffects(state, bundle, SIGIL_NEGATION_ID, CHUTE_ID);

    expectDestroyedByWildcard(state, bundle, SIGIL_NEGATION_ID, effects);
  });

  it('RC-PUT-22: the chute refuses the dot sigil while the press room producer is still needed', () => {
    const bundle = loadContent();
    const state = chuteState({
      inventory: [SIGIL_DOT_ID],
      puzzles: { [STAMP_NOTATION_PUZZLE_ID]: { phase: 'solved' } },
      progress: progressVisiting(NOTATION_CABINET_ID, PROMPT_PRESS_ID),
    });

    const effects = putEffects(state, bundle, SIGIL_DOT_ID, CHUTE_ID);

    expectProtectedRefusal(state, bundle, SIGIL_DOT_ID, effects);
  });
});
