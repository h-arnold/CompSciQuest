// The per-topic action-to-replies mapping the quest renderer reads (quests.md
// §8, npcs.md §2): one card-authored prompt and every `responses` entry with
// its position, so a printer can attribute each reply to the action above it
// and a future player-facing mode can reuse the same reading.

import { asArray, asRecord, asText } from '../gates/common.ts';

export interface TopicReply {
  readonly position: number; // 1-based
  readonly value: unknown; // the card's responses[position - 1], untouched
}

export interface TopicAttribution {
  readonly prompt: string;
  readonly strategy: string | undefined; // raw authored kind, or undefined
  readonly replies: readonly TopicReply[];
}

// The raw authored strategy kind, or undefined when the strategy is absent or
// its kind is not a non-empty string.
function strategyKind(
  data: Readonly<Record<string, unknown>>,
): string | undefined {
  const strategy = asRecord(data['strategy']);
  const kind = strategy === undefined ? '' : asText(strategy['kind']);
  return kind.length === 0 ? undefined : kind;
}

export function topicAttribution(
  data: Readonly<Record<string, unknown>>,
): TopicAttribution {
  return {
    prompt: asText(data['prompt']),
    strategy: strategyKind(data),
    replies: asArray(data['responses']).map((value, index) => ({
      position: index + 1,
      value,
    })),
  };
}

// The same mapping with the printer's fallback: a topic with no prompt prints
// its ID, matching topicPrompt(), so the action line always names the topic.
export function attributedTopic(
  data: Readonly<Record<string, unknown>>,
  id: string,
): TopicAttribution {
  const attribution = topicAttribution(data);
  return {
    ...attribution,
    prompt: attribution.prompt.length === 0 ? id : attribution.prompt,
  };
}
