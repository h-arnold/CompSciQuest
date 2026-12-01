// Runtime node membership from npcs.md §5. The actor's open conversation
// node is read from NpcStateDto.activeNodeId and resolved through the bundle
// catalogue. ConversationFlow and TopicMenu share this helper so neither
// re-derives node membership from raw state (dialogue menu plan, design
// decision 2).
import type { ContentBundle } from '../../content/ContentBundle';
import type { GameState } from '../GameState';
import type { ConversationNode } from './ConversationNode';

export function activeNode(
  bundle: ContentBundle,
  state: GameState,
  actorId: string,
): ConversationNode | undefined {
  const nodeId = state.npcs[actorId]?.activeNodeId;
  return nodeId === undefined ? undefined : bundle.nodes.getById(nodeId);
}
