// Topic menu enumeration from the dialogue menu plan (design decision 2) and
// npcs.md §5. Node membership is priority, never exclusivity. Every node topic
// is also a standing topic with the same id, so while a node is open its
// isActive passing topics are listed first in the node's declared order, then
// all standing topics bound to the actor or unbound in authored order. A closed
// node's topics remain standing topics under their own isActive and once gates.
// Deduplication is by topic id with the node position winning, so a node topic
// never appears twice. The function is pure: it reads state and content,
// applies no effects and emits no events.
import type { ContentBundle } from '../../content/ContentBundle';
import type { GameState } from '../GameState';
import { neutralContext } from '../rules/ConditionContext';
import { createConditionEvaluator } from '../rules/ConditionEvaluator';
import type { ConditionEvaluator } from '../rules/ConditionEvaluator';
import { activeNode } from './ActiveNode';
import type { ConversationTopic } from './ConversationTopic';
import { isExhaustedOnce, isActive } from './TopicSelection';

export function activeTopicsFor(
  bundle: ContentBundle,
  state: GameState,
  actorId: string,
): readonly ConversationTopic[] {
  if (state.npcs[actorId] === undefined) return [];
  const context = neutralContext(bundle, state);
  const evaluator: ConditionEvaluator = createConditionEvaluator();
  const listed: ConversationTopic[] = [];
  const seen = new Set<string>();
  const consider = (topic: ConversationTopic): void => {
    if (
      seen.has(topic.id) ||
      isExhaustedOnce(topic, context, actorId) ||
      !isActive(topic, context, evaluator)
    ) {
      return;
    }
    seen.add(topic.id);
    listed.push(topic);
  };
  // Node layer first, in the node's declared topic order (npcs.md §5).
  const openTopics = activeNode(bundle, state, actorId)?.topics ?? [];
  for (const topic of openTopics) {
    consider(topic);
  }
  // Standing layer: every topic bound to this actor or unbound, in authored
  // order (npcs.md §5). Node membership is priority, never exclusivity, so a
  // topic carried by a closed node is still considered here under its own
  // isActive and once gates. The seen set keeps an open node's copy ahead of
  // its standing counterpart.
  for (const topic of bundle.conversationTopics.all) {
    if (topic.actorId !== undefined && topic.actorId !== actorId) {
      continue;
    }
    consider(topic);
  }
  return listed;
}
