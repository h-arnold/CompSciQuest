---
type: "query"
date: "2026-12-02T16:50:13.234560+00:00"
question: "W6-ASSISTANCE-WARD: which node owns the Priya reason turn's message/flag/exit-node events and the single tutorial-mechanics topic-completed, and where do the E-02 SuccessSignalling pins read authored copy?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["handleConversationTopic(),applyStateEffect(),ConversationTopic,SuccessSignalling.test.ts,EffectApplier"]
---

# Q: W6-ASSISTANCE-WARD: which node owns the Priya reason turn's message/flag/exit-node events and the single tutorial-mechanics topic-completed, and where do the E-02 SuccessSignalling pins read authored copy?

## Answer

handleConversationTopic() in src/core/npcs/conversation-flow/TopicResponse.ts:340 selects the topic and applyTopicEffects() at L311 runs the authored effects; applyStateEffect() in src/core/effects/EffectApplier.ts:148 emits flag-changed at L158-160, message at L162-163, node-exited at L305-309 and topic-completed only for a complete-topic effect at L164-173. The Priya reason topic (src/content/authored/conversation-topics.ts L169) authors set-flag, set-actor-state, message 'REASON record signed: Priya wrote your reason.', exit-node and no complete-topic; the single tutorial-mechanics completion is quiz-assistance-orientation onPass in src/content/authored/quizzes.ts L19. tests/npcs/SuccessSignalling.test.ts derives Priya copy from conversationTopics via authoredReply().

## Outcome

- Signal: useful

## Source Nodes

- handleConversationTopic(),applyStateEffect(),ConversationTopic,SuccessSignalling.test.ts,EffectApplier