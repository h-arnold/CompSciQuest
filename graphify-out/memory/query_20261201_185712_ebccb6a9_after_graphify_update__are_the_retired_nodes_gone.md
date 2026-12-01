---
type: "query"
date: "2026-12-01T18:57:12.592193+00:00"
question: "After graphify update, are the retired nodes gone and are there duplicate hubs, bypasses or cross-layer imports?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["conversationOf(),retiredKeywordFindings(),activeTopicsFor(),AskTellMatch,ResolvedTopic"]
---

# Q: After graphify update, are the retired nodes gone and are there duplicate hubs, bypasses or cross-layer imports?

## Answer

Rebuilt graph has 4768 nodes; inferAskActor(), speakingActorIds(), TALKING_STATE and hasKeyword() are gone. AskTellMatch now resolves only to TopicSelection.ts:22, the live askTell object-match type for give/show. God nodes are canonical (vitest, ContentBundle, GameEvent, GameState, Effect). No src/core import reaches application, ui or storage. Bypass checks on conversationOf(), retiredKeywordFindings() and activeTopicsFor() found no parallel owners.

## Outcome

- Signal: useful

## Source Nodes

- conversationOf(),retiredKeywordFindings(),activeTopicsFor(),AskTellMatch,ResolvedTopic