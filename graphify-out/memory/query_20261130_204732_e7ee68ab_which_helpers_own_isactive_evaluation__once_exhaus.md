---
type: "query"
date: "2026-11-30T20:47:32.808250+00:00"
question: "Which helpers own isActive evaluation, once exhaustion and runtime node membership for the topic menu enumeration?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["TopicSelection.ts,ActiveNode.ts,TopicMenu.ts,ConversationFlow.ts"]
---

# Q: Which helpers own isActive evaluation, once exhaustion and runtime node membership for the topic menu enumeration?

## Answer

TopicSelection.isActive (L162) and isExhaustedOnce (L199) exported and reused by TopicMenu.activeTopicsFor; activeNode moved to new shared ActiveNode.ts (bundle, state, actorId) because ConversationFlow will import TopicMenu in DM-C and the reverse import would cycle

## Outcome

- Signal: useful

## Source Nodes

- TopicSelection.ts,ActiveNode.ts,TopicMenu.ts,ConversationFlow.ts