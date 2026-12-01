---
type: "query"
date: "2026-12-01T15:57:18.642944+00:00"
question: "Why is the conversation region hidden after talk ai in Intake and Demonstration rather than naming the AI?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["ConversationPanel", "GameViewData", "speakingActorIds", "applyTopicEffects", "activeTopicsFor"]
---

# Q: Why is the conversation region hidden after talk ai in Intake and Demonstration rather than naming the AI?

## Answer

Expanded via graph vocab: [conversationview, options, active, topics, prompt, conversationpanel, refresh, hidden, empty, speaker]. ConversationPanel.refresh() at src/ui/ConversationPanel.ts L17 hides the element when data.conversation is undefined. Game.getViewData() at src/application/Game.ts L490 builds conversation only when an NPC stateId equals TALKING_STATE (src/core/npcs/conversation-flow/ConversationState.ts L10, speakingActorIds() L37). The authored AI topics, for example topic-ai-ward-default at src/content/authored/conversation-topics.ts L101, carry an effect that sets npc-the-ai back to actorstate-ai-reluctant-guide. applyTopicEffects() at src/core/npcs/conversation-flow/TopicResponse.ts L109 applies that effect after the AI speaks, so no TALKING actor survives the turn and the region is empty. This is a content and menu wiring issue already routed in PLAYTEST-menu-labels.md finding 5, distinct from the DialogueSystem handover fix.

## Outcome

- Signal: useful

## Source Nodes

- ConversationPanel
- GameViewData
- speakingActorIds
- applyTopicEffects
- activeTopicsFor