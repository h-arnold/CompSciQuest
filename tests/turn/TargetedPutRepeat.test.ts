// Red-first tests for targeted-put repeat semantics (matrix rows TP-REP-01 to
// TP-REP-03; targeted-puts plan §2.6). Card rows have no spoken-row guard, so a
// message-only row, a set-flag row and a destructive reward row all run again on
// the next put. Every collaborator is injected: no authored YAML, real storage,
// clock, Math.random, network or file system.
import { describe, expect, it } from 'vitest';
import type { Effect } from '../../src/core/effects/Effect';
import { applyEffects, isMessage, putEffects } from '../fixtures/putSeam';
import {
  PUT_ITEM_ID,
  REWARD_TEXT,
  TARGET_ID,
  flagEffect,
  messageEffect,
  putRow,
  putScene,
  targetItem,
  type PutScene,
} from '../fixtures/targetedPuts';

const REPEAT_FLAG = 'repeat-put-flag';
const REPEAT_MESSAGE = 'The bin answers every offering.';

function runPut(scene: PutScene): readonly Effect[] {
  return putEffects(scene.state, scene.bundle, PUT_ITEM_ID, TARGET_ID);
}

function messageTexts(effects: readonly Effect[]): readonly string[] {
  return effects.filter(isMessage).map((effect) => effect.text);
}

describe('targeted put repeat semantics (TP-REP-01 to TP-REP-03)', () => {
  it('TP-REP-01: a message-only card row repeats on every put', () => {
    const target = targetItem([
      putRow({
        itemId: PUT_ITEM_ID,
        effects: [messageEffect(REPEAT_MESSAGE)],
      }),
    ]);
    const scene = putScene({ target });

    const first = runPut(scene);
    applyEffects(scene.state, scene.bundle, first);
    const second = runPut(scene);

    expect(messageTexts(first)).toContain(REPEAT_MESSAGE);
    expect(
      messageTexts(second),
      'there is no spoken-row guard, so the second put speaks again',
    ).toContain(REPEAT_MESSAGE);
  });

  it('TP-REP-02: a set-flag card row emits the same flag both times', () => {
    const target = targetItem([
      putRow({ itemId: PUT_ITEM_ID, effects: [flagEffect(REPEAT_FLAG)] }),
    ]);
    const scene = putScene({ target });

    const first = runPut(scene);
    applyEffects(scene.state, scene.bundle, first);
    const second = runPut(scene);

    expect(first).toContainEqual(flagEffect(REPEAT_FLAG));
    expect(second).toContainEqual(flagEffect(REPEAT_FLAG));
    applyEffects(scene.state, scene.bundle, second);
    expect(scene.state.flags[REPEAT_FLAG]).toBe(true);
  });

  it('TP-REP-03: a destructive reward row applies again for a second instance', () => {
    const target = targetItem([
      putRow({
        itemId: PUT_ITEM_ID,
        destroysItem: true,
        effects: [{ kind: 'change-lives', delta: 1, reason: 'repeat reward' }],
        text: REWARD_TEXT,
      }),
    ]);
    const scene = putScene({
      target,
      inventory: [PUT_ITEM_ID, PUT_ITEM_ID],
    });

    const first = runPut(scene);
    expect(first).toContainEqual({
      kind: 'change-lives',
      delta: 1,
      reason: 'repeat reward',
    });
    applyEffects(scene.state, scene.bundle, first);
    expect(
      scene.state.player.inventory.filter((id) => id === PUT_ITEM_ID),
      'one instance is consumed by the first put',
    ).toHaveLength(1);

    const second = runPut(scene);
    expect(second).toContainEqual({
      kind: 'change-lives',
      delta: 1,
      reason: 'repeat reward',
    });
    applyEffects(scene.state, scene.bundle, second);
    expect(scene.state.player.lives).toBe(5);
    expect(scene.state.player.inventory).not.toContain(PUT_ITEM_ID);
  });
});
