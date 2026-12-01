// W7UN-01..05 — focused regression for W7 CLIVE playtest Finding 1
// (.opencode/scratchpad/content/assistance-ward/w7-clive-playtest.md, Findings §1).
// The natural `unlock <target>` attempt must teach the item-first form instead
// of ending in a bare parser refusal. Observable contracts only: resolve each
// raw phrase, run the resolved command's registered handler, inspect the
// emitted effects and the whole state. Every object comes from the deterministic
// in-memory ward fixture — no authored YAML, storage, clock, random or network.
import { describe, expect, it } from 'vitest';
import { resolveGameCommand } from '../../src/application/commandResolution';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { Command } from '../../src/core/commands/Command';
import type { Effect } from '../../src/core/effects/Effect';
import type { GameState } from '../../src/core/GameState';
import type { TurnContext } from '../../src/core/TurnContext';
import { loadVerbTable, type VerbTableLike } from '../fixtures/parser';
import {
  messageTexts,
  stateSnapshot,
  W7_CABINET_ID,
  w7UnlockBundle,
  w7UnlockContext,
  w7UnlockState,
} from '../fixtures/wardW7Infrastructure';

// Pinned once: the accepted in-world nudge for the one-target unlock form.
const NUDGE = 'That lock wants a key in hand; try the key first.';
const GENERIC_REFUSAL = "I don't understand that.";
const UNLOCK_FLAG = `container-unlocked:${W7_CABINET_ID}`;

function handleRaw(
  table: VerbTableLike,
  raw: string,
  state: GameState,
  bundle: ContentBundle,
): readonly Effect[] {
  const command: Command = resolveGameCommand(raw, state, bundle);
  const context: TurnContext = { ...w7UnlockContext(state), command };
  const handler = table.getCommandHandler(command);
  expect(
    handler,
    `the command resolved from '${raw}' must have a verb handler`,
  ).toBeTypeOf('function');
  return handler?.(command, context) ?? [];
}

describe('W7 unlock nudge — one-target form (application-and-ui.md §5.1/§5.2; areas.md N5)', () => {
  it('W7UN-01: unlock <target> with no acting item gives the in-voice nudge, never the bare generic refusal', async () => {
    const table = await loadVerbTable();

    for (const hasKey of [false, true]) {
      const state = w7UnlockState(hasKey);
      const before = stateSnapshot(state);
      const effects = handleRaw(
        table,
        'unlock practice cabinet',
        state,
        w7UnlockBundle(),
      );
      const texts = messageTexts(effects);

      expect(texts, `key in hand: ${hasKey}`).toEqual([NUDGE]);
      expect(texts).not.toContain(GENERIC_REFUSAL);
      expect(stateSnapshot(state)).toBe(before);
    }
  });

  it('W7UN-04: the one-target form only gives feedback — no flag, transfer or other state change', async () => {
    const table = await loadVerbTable();

    for (const hasKey of [false, true]) {
      const state = w7UnlockState(hasKey);
      const before = stateSnapshot(state);
      const effects = handleRaw(
        table,
        'unlock practice cabinet',
        state,
        w7UnlockBundle(),
      );

      expect(
        effects.filter((effect) => effect.kind === 'set-flag'),
        'the nudge must not set a flag',
      ).toEqual([]);
      expect(
        effects.filter((effect) => effect.kind === 'transfer-item'),
        'the nudge must not move an item',
      ).toEqual([]);
      expect(state.flags[UNLOCK_FLAG]).toBeUndefined();
      expect(messageTexts(effects)).toEqual([NUDGE]);
      expect(stateSnapshot(state)).toBe(before);
    }
  });
});

describe('W7 unlock nudge — documented forms preserved (application-and-ui.md §5.1/§5.2)', () => {
  it('W7UN-02: unlock <item> <target> still sets only the unlock flag and emits "You unlock it."', async () => {
    const table = await loadVerbTable();
    const state = w7UnlockState(true);
    const before = stateSnapshot(state);

    const effects = handleRaw(
      table,
      'unlock practice key practice cabinet',
      state,
      w7UnlockBundle(),
    );

    expect(effects.filter((effect) => effect.kind === 'set-flag')).toEqual([
      { kind: 'set-flag', flag: UNLOCK_FLAG, value: true },
    ]);
    expect(messageTexts(effects)).toEqual(['You unlock it.']);
    expect(messageTexts(effects)).not.toContain(NUDGE);
    expect(stateSnapshot(state)).toBe(before);
  });

  it('W7UN-03: unlock <item> with <target> still sets only the unlock flag and emits "You unlock it."', async () => {
    const table = await loadVerbTable();
    const state = w7UnlockState(true);
    const before = stateSnapshot(state);

    const effects = handleRaw(
      table,
      'unlock practice key with practice cabinet',
      state,
      w7UnlockBundle(),
    );

    expect(effects.filter((effect) => effect.kind === 'set-flag')).toEqual([
      { kind: 'set-flag', flag: UNLOCK_FLAG, value: true },
    ]);
    expect(messageTexts(effects)).toEqual(['You unlock it.']);
    expect(messageTexts(effects)).not.toContain(NUDGE);
    expect(stateSnapshot(state)).toBe(before);
  });
});

describe('W7 unlock nudge — unmatched forms unchanged (application-and-ui.md §5.2)', () => {
  it('W7UN-05: bare unlock and an unresolvable phrase keep the generic refusal and change nothing', async () => {
    const table = await loadVerbTable();

    for (const raw of ['unlock', 'unlock nonsense'] as const) {
      const state = w7UnlockState(true);
      const before = stateSnapshot(state);
      const effects = handleRaw(table, raw, state, w7UnlockBundle());
      const texts = messageTexts(effects);

      expect(texts, `raw phrase: '${raw}'`).toHaveLength(1);
      expect(texts[0]?.trim() ?? '').not.toBe('');
      expect(
        texts,
        `raw phrase: '${raw}' drops the old bare refusal`,
      ).not.toContain(GENERIC_REFUSAL);
      expect(texts).not.toContain(NUDGE);
      expect(stateSnapshot(state)).toBe(before);
    }
  });
});
