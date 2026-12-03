---
type: "query"
date: "2026-12-02T13:51:36.574176+00:00"
question: "Which node owns the give/show item announcement after NPC-SHOW-GIVE-01?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["announceItemInteraction(),conversationTransfer(),respondToTopic(),transferItem(),withArticle(),displayNameOf()"]
---

# Q: Which node owns the give/show item announcement after NPC-SHOW-GIVE-01?

## Answer

announceItemInteraction() in src/core/npcs/conversation-flow/TopicResponse.ts owns both the give hand line (inserted after its matching item-moved) and the show display line (appended once); conversationTransfer() is gated to give, so show never receives a built-in transfer or the puzzle refusal.

## Outcome

- Signal: useful

## Source Nodes

- announceItemInteraction(),conversationTransfer(),respondToTopic(),transferItem(),withArticle(),displayNameOf()