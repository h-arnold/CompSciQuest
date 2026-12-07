// Red-first tests for the targeted-put reply preference (matrix rows TP-RES-17
// to TP-RES-21; targeted-puts plan §2.3, application-and-ui.md §5.2). A matched
// card row's reply is its literal text, then the spoken card's
// interactionText.success, useText.success and description. Every collaborator
// is injected: no authored YAML, real storage, clock, Math.random or network.
import { describe, expect, it } from 'vitest';
import { putInteraction } from '../../src/core/commands/InteractionRules';
import type { Effect } from '../../src/core/effects/Effect';
import { contextFor, isMessage } from '../fixtures/putSeam';
import {
  PUT_CARD_LINE,
  PUT_DESCRIPTION,
  PUT_ITEM_ID,
  PUT_USE_LINE,
  SPECIFIC_FLAG,
  SPECIFIC_TEXT,
  TARGET_CARD_LINE,
  TARGET_DESCRIPTION,
  TARGET_ID,
  TARGET_USE_LINE,
  flagEffect,
  putItem,
  putRow,
  putScene,
  targetItem,
  type PutScene,
} from '../fixtures/targetedPuts';

function resolveOutcome(scene: PutScene) {
  const command = {
    kind: 'put',
    itemId: PUT_ITEM_ID,
    targetId: TARGET_ID,
  } as const;
  return putInteraction(
    command,
    contextFor(scene.state, scene.bundle, command),
  );
}

function messageTexts(effects: readonly Effect[]): readonly string[] {
  return effects.filter(isMessage).map((effect) => effect.text);
}

describe('targeted put reply preference (TP-RES-17 to TP-RES-21)', () => {
  it('TP-RES-17: literal text wins over a speaks field even if the validator were bypassed', () => {
    const target = targetItem(
      [
        putRow({
          itemId: PUT_ITEM_ID,
          text: SPECIFIC_TEXT,
          speaksTargetText: true,
        }),
      ],
      { interactionText: { success: TARGET_CARD_LINE } },
    );

    const outcome = resolveOutcome(putScene({ target }));

    expect(messageTexts(outcome.effects)).toEqual([SPECIFIC_TEXT]);
  });

  it('TP-RES-18: speaksTargetText prefers interactionText, then useText, then description', () => {
    const row = putRow({ itemId: PUT_ITEM_ID, speaksTargetText: true });
    const cases = [
      {
        label: 'interactionText',
        target: targetItem([row], {
          interactionText: { success: TARGET_CARD_LINE },
          useText: { success: TARGET_USE_LINE },
        }),
        expected: TARGET_CARD_LINE,
      },
      {
        label: 'useText',
        target: targetItem([row], { useText: { success: TARGET_USE_LINE } }),
        expected: TARGET_USE_LINE,
      },
      {
        label: 'description',
        target: targetItem([row]),
        expected: TARGET_DESCRIPTION,
      },
    ];

    for (const entry of cases) {
      const outcome = resolveOutcome(putScene({ target: entry.target }));
      expect(messageTexts(outcome.effects), entry.label).toEqual([
        entry.expected,
      ]);
    }
  });

  it('TP-RES-19: speaksItemText prefers the put item interactionText, then useText, then description', () => {
    const target = targetItem(
      [putRow({ itemId: PUT_ITEM_ID, speaksItemText: true })],
      { interactionText: { success: TARGET_CARD_LINE } },
    );
    const cases = [
      {
        label: 'interactionText',
        item: putItem({
          interactionText: { success: PUT_CARD_LINE },
          useText: { success: PUT_USE_LINE },
        }),
        expected: PUT_CARD_LINE,
      },
      {
        label: 'useText',
        item: putItem({ useText: { success: PUT_USE_LINE } }),
        expected: PUT_USE_LINE,
      },
      {
        label: 'description',
        item: putItem(),
        expected: PUT_DESCRIPTION,
      },
    ];

    for (const entry of cases) {
      const outcome = resolveOutcome(putScene({ target, items: [entry.item] }));
      expect(messageTexts(outcome.effects), entry.label).toEqual([
        entry.expected,
      ]);
    }
  });

  it('TP-RES-20: a row with no reply source and no message effect adds no reply', () => {
    const target = targetItem([
      putRow({ itemId: PUT_ITEM_ID, effects: [flagEffect(SPECIFIC_FLAG)] }),
    ]);

    const outcome = resolveOutcome(putScene({ target }));

    expect(outcome.effects).toEqual([flagEffect(SPECIFIC_FLAG)]);
  });

  it('TP-RES-21: a wildcard speaksItemText row speaks the actual put item card line', () => {
    const target = targetItem([putRow({ speaksItemText: true })]);
    const cases = [
      {
        label: 'interactionText',
        item: putItem({
          interactionText: { success: PUT_CARD_LINE },
          useText: { success: PUT_USE_LINE },
        }),
        expected: PUT_CARD_LINE,
      },
      {
        label: 'useText',
        item: putItem({ useText: { success: PUT_USE_LINE } }),
        expected: PUT_USE_LINE,
      },
      {
        label: 'description',
        item: putItem(),
        expected: PUT_DESCRIPTION,
      },
    ];

    for (const entry of cases) {
      const outcome = resolveOutcome(putScene({ target, items: [entry.item] }));
      expect(messageTexts(outcome.effects), entry.label).toEqual([
        entry.expected,
      ]);
    }
  });
});
