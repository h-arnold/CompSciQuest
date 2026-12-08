// Text selection from conditional-text.md §Selection: the first variant from
// variantsOf() whose condition evaluates true wins, otherwise the block
// default. Fallthrough to a non-string runtime default throws a TypeError.
// Condition truth is delegated to the canonical evaluator
// (shared-rules.md §3); this module owns only order and fallback, writes
// nothing and caches nothing.
import type { ConditionalText } from '../../content/ConditionalText';
import { variantsOf } from '../../content/ConditionalText';
import type { TurnContext } from '../TurnContext';
import { createConditionEvaluator } from './ConditionEvaluator';

export function selectText(
  value: ConditionalText,
  context: TurnContext,
): string {
  if (typeof value === 'string') return value;
  const evaluator = createConditionEvaluator();
  for (const variant of variantsOf(value)) {
    if (evaluator.evaluate(variant.when, context.state, context)) {
      return variant.text;
    }
  }
  const fallback: unknown = value.default;
  if (typeof fallback !== 'string') {
    throw new TypeError('conditional text default must be a string');
  }
  return fallback;
}
