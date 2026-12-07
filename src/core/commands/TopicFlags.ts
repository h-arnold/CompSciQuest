// Flags a conversation topic can produce for puzzle item protection. A topic
// is attributed to the item it names, so protection reads the same effects the
// dialogue runtime applies (npcs.md §2, §4; puzzles.md §2).
import type { Effect } from '../effects/Effect';
import type { ConversationTopic } from '../npcs/ConversationTopic';
import type { TurnContext } from '../TurnContext';

// Every flag a set-flag effect writes, whatever value it writes: protection
// cares which flags a rule can touch, not whether the last write lit them.
export function flagsSetBy(effects: readonly Effect[]): readonly string[] {
  return effects.flatMap((effect) =>
    effect.kind === 'set-flag' ? [effect.flag] : [],
  );
}

// A topic produces its own set-flag effects plus the pass effects of every
// quiz it starts. Its isActive gates activation rather than production, so it
// is deliberately not read here.
export function producedFlagsForTopic(
  context: TurnContext,
  topic: ConversationTopic,
): readonly string[] {
  const flags = [...flagsSetBy(topic.effects)];
  for (const effect of topic.effects) {
    if (effect.kind !== 'start-quiz') continue;
    const quiz = context.bundle.quizzes.getById(effect.quizId);
    if (quiz !== undefined) flags.push(...flagsSetBy(quiz.onPass));
  }
  return flags;
}

// Give/show topics name their subject through itemIds; ask/tell/askTell topics
// name it through objectIds (npcs.md §2). Special topics name no item.
export function doesTopicMatchItem(
  topic: ConversationTopic,
  itemId: string,
): boolean {
  const match = topic.match;
  if ('itemIds' in match) return match.itemIds.includes(itemId);
  if ('objectIds' in match) return match.objectIds.includes(itemId);
  return false;
}
