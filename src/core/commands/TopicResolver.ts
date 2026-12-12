// Signature owned by this file: TopicResolver.resolve. Typed ask and tell are
// accepted conversation openers but do not select a topic by keyword, so the
// resolver only reads state to resolve a give or show object: a visible name
// first, then a declared object phrase, then free text.
import type { ContentBundle } from '../../content/ContentBundle';
import type { GameState } from '../GameState';
import type { ConversationNode } from '../npcs/ConversationNode';
import type { ResolvedTopic } from '../npcs/ResolvedTopic';
import { findDeclaredObjectPhrase } from '../npcs/TopicPhrase';
import { createNameResolver } from './NameResolver';

export interface TopicResolver {
  resolve(
    phrase: string,
    state: GameState,
    node?: ConversationNode,
    actorId?: string,
  ): ResolvedTopic;
}

export function createTopicResolver(dependencies: {
  readonly bundle: ContentBundle;
}): TopicResolver {
  const names = createNameResolver();
  const { bundle } = dependencies;
  return {
    resolve(phrase, state, _node, actorId): ResolvedTopic {
      const normalised = phrase.trim().toLowerCase();
      const visibleId = names.resolve(normalised, state, bundle);
      if (visibleId !== undefined)
        return { kind: 'object', objectId: visibleId };
      const declared = findDeclaredObjectPhrase(phrase, bundle, actorId);
      return declared === undefined
        ? { kind: 'free-text', text: phrase.trim() }
        : { kind: 'object', objectId: declared.objectId };
    },
  };
}
