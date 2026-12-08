// Red tests for conditional text selection (feature-32 S1;
// docs/feature-plans/conditional-text.md §Selection; branch-matrix
// CT-SEL-01…12). The selector lives at src/core/rules/TextSelection.ts and
// the text contract at src/content/ConditionalText.ts. Per-kind condition truth stays
// in ConditionEvaluator.test.ts: here tests only pin selection order,
// fallback, purity, malformed-entry skipping and delegation to the canonical
// evaluator.
import { describe, expect, it } from 'vitest';
import type { ConditionalText } from '../../src/content/ConditionalText';
import { variantsOf } from '../../src/content/ConditionalText';
import type { GameState } from '../../src/core/GameState';
import type { Condition } from '../../src/core/rules/Condition';
import { createConditionEvaluator } from '../../src/core/rules/ConditionEvaluator';
import { selectText } from '../../src/core/rules/TextSelection';
import { mechanicsState, snapshot, turnContext } from '../fixtures/mechanics';

const LIT_FLAG = 'lamp-lit';
const SECOND_FLAG = 'bell-rung';
const COUNTER_KEY = 'hints-shown:h1';

const DEFAULT_TEXT = 'The range has gone cold.';
const VARIANT_TEXT = 'The range ticks under a low blue flame.';
const FIRST_TEXT = 'The first matching line.';
const SECOND_TEXT = 'The second matching line.';
const LATER_TEXT = 'A later valid line.';

const LIT_CONDITION: Condition = { kind: 'flag-set', flag: LIT_FLAG };
const SECOND_CONDITION: Condition = {
  kind: 'flag-set',
  flag: SECOND_FLAG,
};

function stateWith(
  flags: Readonly<Record<string, boolean>>,
  counters: Readonly<Record<string, number>> = {},
): GameState {
  return mechanicsState({ flags: { ...flags }, counters: { ...counters } });
}

function contextFor(state: GameState) {
  return turnContext(state);
}

// Runtime-malformed fixtures deliberately bypass the static union. The cast
// goes through unknown and is confined to the malformed cases below.
function asConditionalText(value: unknown): ConditionalText {
  return value as ConditionalText;
}

describe('conditional text selection (conditional-text.md §Selection)', () => {
  it('CT-SEL-01: a plain string passthrough returns itself unchanged', () => {
    const state = stateWith({ [LIT_FLAG]: true });
    const context = contextFor(state);
    const plain = 'A plain line that never changes.';

    expect(selectText(plain, context)).toBe(plain);
  });

  it('CT-SEL-02: one literal flag-set variant returns its text when the flag is set', () => {
    const block: ConditionalText = {
      default: DEFAULT_TEXT,
      variants: [{ when: LIT_CONDITION, text: VARIANT_TEXT }],
    };
    const litContext = contextFor(stateWith({ [LIT_FLAG]: true }));
    const darkContext = contextFor(stateWith({}));

    expect(selectText(block, litContext)).toBe(VARIANT_TEXT);
    expect(selectText(block, darkContext)).toBe(DEFAULT_TEXT);
  });

  it('CT-SEL-03: an all variant returns its text only when both literals hold', () => {
    const block: ConditionalText = {
      default: DEFAULT_TEXT,
      variants: [
        {
          when: { kind: 'all', of: [LIT_CONDITION, SECOND_CONDITION] },
          text: VARIANT_TEXT,
        },
      ],
    };
    const bothContext = contextFor(
      stateWith({ [LIT_FLAG]: true, [SECOND_FLAG]: true }),
    );
    const oneContext = contextFor(stateWith({ [LIT_FLAG]: true }));

    expect(selectText(block, bothContext)).toBe(VARIANT_TEXT);
    expect(selectText(block, oneContext)).toBe(DEFAULT_TEXT);
  });

  it('CT-SEL-04: an any variant returns its text when exactly one literal holds', () => {
    const block: ConditionalText = {
      default: DEFAULT_TEXT,
      variants: [
        {
          when: { kind: 'any', of: [LIT_CONDITION, SECOND_CONDITION] },
          text: VARIANT_TEXT,
        },
      ],
    };
    const oneContext = contextFor(stateWith({ [SECOND_FLAG]: true }));
    const noneContext = contextFor(stateWith({}));

    expect(selectText(block, oneContext)).toBe(VARIANT_TEXT);
    expect(selectText(block, noneContext)).toBe(DEFAULT_TEXT);
  });

  it('CT-SEL-05: a not variant returns its text when the inner literal is false', () => {
    const block: ConditionalText = {
      default: DEFAULT_TEXT,
      variants: [
        {
          when: { kind: 'not', of: LIT_CONDITION },
          text: VARIANT_TEXT,
        },
      ],
    };
    const darkContext = contextFor(stateWith({}));
    const litContext = contextFor(stateWith({ [LIT_FLAG]: true }));

    expect(selectText(block, darkContext)).toBe(VARIANT_TEXT);
    expect(selectText(block, litContext)).toBe(DEFAULT_TEXT);
  });

  it('CT-SEL-06: the first matching variant wins when two variants match', () => {
    const block: ConditionalText = {
      default: DEFAULT_TEXT,
      variants: [
        {
          when: { kind: 'all', of: [LIT_CONDITION, SECOND_CONDITION] },
          text: FIRST_TEXT,
        },
        { when: LIT_CONDITION, text: SECOND_TEXT },
      ],
    };
    const state = stateWith({ [LIT_FLAG]: true, [SECOND_FLAG]: true });
    const context = contextFor(state);

    expect(selectText(block, context)).toBe(FIRST_TEXT);
  });

  it('CT-SEL-07: no matching variant returns the block default', () => {
    const block: ConditionalText = {
      default: DEFAULT_TEXT,
      variants: [
        { when: LIT_CONDITION, text: VARIANT_TEXT },
        { when: SECOND_CONDITION, text: SECOND_TEXT },
      ],
    };
    const context = contextFor(stateWith({}));

    expect(selectText(block, context)).toBe(DEFAULT_TEXT);
  });

  it('CT-SEL-08: selection is pure and uncached, so flipping the flag changes the result', () => {
    const block: ConditionalText = {
      default: DEFAULT_TEXT,
      variants: [{ when: LIT_CONDITION, text: VARIANT_TEXT }],
    };
    const litState = stateWith({ [LIT_FLAG]: true });
    const darkState = stateWith({});
    const litContext = contextFor(litState);
    const darkContext = contextFor(darkState);
    const before = snapshot(litState);
    const darkBefore = snapshot(darkState);

    expect(selectText(block, litContext)).toBe(VARIANT_TEXT);
    expect(snapshot(litState)).toBe(before);
    expect(selectText(block, darkContext)).toBe(DEFAULT_TEXT);
    expect(selectText(block, litContext)).toBe(VARIANT_TEXT);
    expect(snapshot(litState)).toBe(before);
    expect(snapshot(darkState)).toBe(darkBefore);
  });

  it('CT-SEL-09: malformed runtime entries are skipped without throwing', () => {
    const state = stateWith({ [LIT_FLAG]: true });
    const context = contextFor(state);
    const laterValid = { when: LIT_CONDITION, text: LATER_TEXT };

    const nonRecordEntry = asConditionalText({
      default: DEFAULT_TEXT,
      variants: [42, laterValid],
    });
    expect(() => selectText(nonRecordEntry, context)).not.toThrow();
    expect(selectText(nonRecordEntry, context)).toBe(LATER_TEXT);

    const nonRecordWhen = asConditionalText({
      default: DEFAULT_TEXT,
      variants: [{ when: 42, text: FIRST_TEXT }, laterValid],
    });
    expect(() => selectText(nonRecordWhen, context)).not.toThrow();
    expect(selectText(nonRecordWhen, context)).toBe(LATER_TEXT);

    const nonStringText = asConditionalText({
      default: DEFAULT_TEXT,
      variants: [{ when: LIT_CONDITION, text: 42 }, laterValid],
    });
    expect(() => selectText(nonStringText, context)).not.toThrow();
    expect(selectText(nonStringText, context)).toBe(LATER_TEXT);

    const onlyMalformed = asConditionalText({
      default: DEFAULT_TEXT,
      variants: [
        42,
        { when: 42, text: FIRST_TEXT },
        { when: LIT_CONDITION, text: 42 },
      ],
    });
    expect(() => selectText(onlyMalformed, context)).not.toThrow();
    expect(selectText(onlyMalformed, context)).toBe(DEFAULT_TEXT);

    // variantsOf() itself is total over unknown (conditional-text.md
    // §Validation): a non-array variants yields none, malformed entries are
    // skipped and only a string text payload is yielded.
    const nonArrayVariants = asConditionalText({
      default: DEFAULT_TEXT,
      variants: 'none',
    });
    expect(variantsOf(nonArrayVariants)).toEqual([]);
    expect(variantsOf('A plain line that never changes.')).toEqual([]);
    const mixedVariants = asConditionalText({
      default: DEFAULT_TEXT,
      variants: [
        42,
        { when: 42, text: FIRST_TEXT },
        { when: LIT_CONDITION, text: 42 },
        laterValid,
      ],
    });
    expect(variantsOf(mixedVariants)).toEqual([laterValid]);
  });

  it('CT-SEL-10: selection delegates condition truth to the canonical evaluator', () => {
    const evaluator = createConditionEvaluator();
    const state = stateWith({ [LIT_FLAG]: true }, { [COUNTER_KEY]: 3 });
    const context = contextFor(state);
    const conditions: readonly Condition[] = [
      { kind: 'flag-set', flag: LIT_FLAG },
      { kind: 'flag-set', flag: SECOND_FLAG },
      { kind: 'counter-at-least', key: COUNTER_KEY, value: 3 },
      { kind: 'counter-at-least', key: COUNTER_KEY, value: 4 },
    ];

    for (const condition of conditions) {
      const expected = evaluator.evaluate(condition, state, context)
        ? VARIANT_TEXT
        : DEFAULT_TEXT;
      const block: ConditionalText = {
        default: DEFAULT_TEXT,
        variants: [{ when: condition, text: VARIANT_TEXT }],
      };
      expect(selectText(block, context)).toBe(expected);
    }
  });

  it('CT-SEL-11: counter-at-least matches at the threshold and not one below', () => {
    const block: ConditionalText = {
      default: DEFAULT_TEXT,
      variants: [
        {
          when: { kind: 'counter-at-least', key: COUNTER_KEY, value: 2 },
          text: VARIANT_TEXT,
        },
      ],
    };
    const atContext = contextFor(stateWith({}, { [COUNTER_KEY]: 2 }));
    const belowContext = contextFor(stateWith({}, { [COUNTER_KEY]: 1 }));

    expect(selectText(block, atContext)).toBe(VARIANT_TEXT);
    expect(selectText(block, belowContext)).toBe(DEFAULT_TEXT);
  });

  it('CT-SEL-12: fallthrough to a non-string block default throws, but an earlier matching variant still returns', () => {
    const badDefault = asConditionalText({
      default: 42,
      variants: [{ when: LIT_CONDITION, text: VARIANT_TEXT }],
    });
    const litContext = contextFor(stateWith({ [LIT_FLAG]: true }));
    const darkContext = contextFor(stateWith({}));

    expect(selectText(badDefault, litContext)).toBe(VARIANT_TEXT);
    expect(() => selectText(badDefault, darkContext)).toThrow(Error);
  });
});
