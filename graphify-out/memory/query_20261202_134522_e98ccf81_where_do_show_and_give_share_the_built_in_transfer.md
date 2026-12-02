---
type: "query"
date: "2026-12-02T13:45:22.967591+00:00"
question: "Where do show and give share the built-in transfer and handover announcement?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["conversationTransfer(), announceHandover(), respondToTopic(), npcHandler()"]
---

# Q: Where do show and give share the built-in transfer and handover announcement?

## Answer

conversationTransfer() and announceHandover() in src/core/npcs/conversation-flow/TopicResponse.ts own the built-in transfer and the hand/display line; both are called from respondToTopic(). npcHandler() owns the carried-item precondition. show must gate the transfer and emit a display line through withArticle()/displayNameOf().

## Outcome

- Signal: useful

## Source Nodes

- conversationTransfer(), announceHandover(), respondToTopic(), npcHandler()