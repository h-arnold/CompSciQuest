// Response-level conditional text fixtures (plan §4.2; npcs.md §2).
// `ConversationTopic.responses` is `readonly ConditionalText[]`, so the valid
// helpers below are typed directly. One explicitly malformed helper keeps the
// `as unknown as ConversationTopic` funnel confined to VT-16's raw entries; no
// test uses `as any`.
import type {
  ConditionalText,
  TextVariant,
} from '../../src/content/ConditionalText';
import type { ConversationTopic } from '../../src/core/npcs/ConversationTopic';

// A typed conditional response block: the same shape the authored DTO carries,
// without the raw-record view the schema fixtures deliberately use.
export function responseBlock(
  variants: readonly TextVariant[],
  defaultText: string,
): ConditionalText {
  return { default: defaultText, variants };
}

export function flagVariant(flag: string, text: string): TextVariant {
  return { when: { kind: 'flag-set', flag }, text };
}

export function topicWithResponses(
  base: ConversationTopic,
  responses: readonly ConditionalText[],
): ConversationTopic {
  return { ...base, responses };
}

// Deliberately malformed entries for VT-16: the runtime must skip them and
// fall back to the default rather than throw.
export function topicWithMalformedResponses(
  base: ConversationTopic,
  responses: readonly unknown[],
): ConversationTopic {
  return { ...base, responses } as unknown as ConversationTopic;
}
