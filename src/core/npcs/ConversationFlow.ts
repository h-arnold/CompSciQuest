// NPC turn mechanics shared by the phase-4 DialogueSystem (npcs.md §4, §5, §7).
// This module keeps the original import path; the implementations are grouped
// by responsibility under ./conversation-flow.
export {
  speakingActorIds,
  TALKING_STATE,
} from './conversation-flow/ConversationState';
export {
  endConversation,
  expireNode,
  startConversation,
} from './conversation-flow/ConversationLifecycle';
export {
  createNpcTopicResolver,
  handleConversationTopic,
  handleIdleTopic,
} from './conversation-flow/TopicResponse';
export {
  hasHandledNpcTurn,
  isLeavingRoom,
} from './conversation-flow/TurnClassification';
