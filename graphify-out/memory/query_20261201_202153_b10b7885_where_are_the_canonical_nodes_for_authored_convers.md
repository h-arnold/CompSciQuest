---
type: "query"
date: "2026-12-01T20:21:53.516232+00:00"
question: "Where are the canonical nodes for authored conversation topic completion, flag-changed and topic-completed events, menu prompt labels and the E-02 Priya success-signalling pins?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["handleConversationTopic(),applyStateEffect(),menuLabel(),ConversationTopic,ConversationView,SuccessSignalling.test.ts"]
---

# Q: Where are the canonical nodes for authored conversation topic completion, flag-changed and topic-completed events, menu prompt labels and the E-02 Priya success-signalling pins?

## Answer

handleConversationTopic() in src/core/npcs/conversation-flow/TopicResponse.ts:326 drives select-topic turns; applyStateEffect() in src/core/effects/EffectApplier.ts:148 emits flag-changed and topic-completed; menuLabel() in src/application/Game.ts:104 renders the authored prompt; ConversationView in src/application/GameViewData.ts:44 exposes menu options. The four Priya E-02 pins live in tests/npcs/SuccessSignalling.test.ts and read real authored data from src/content/authored/conversation-topics.ts and nodes.ts.

## Outcome

- Signal: useful

## Source Nodes

- handleConversationTopic(),applyStateEffect(),menuLabel(),ConversationTopic,ConversationView,SuccessSignalling.test.ts