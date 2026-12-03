---
type: "query"
date: "2026-12-02T22:00:57.037153+00:00"
question: "Where is the canonical show/give transfer gate and how do the generated ward names feed the display line?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["conversationTransfer", "announceItemInteraction", "transferItem", "resolveGameCommand", "loadContent", "createInitial"]
---

# Q: Where is the canonical show/give transfer gate and how do the generated ward names feed the display line?

## Answer

conversationTransfer() at src/core/npcs/conversation-flow/TopicResponse.ts:L147 is the sole give-only gate; announceItemInteraction() at L176 builds the show/give lines from withArticle(item.name) and displayNameOf(actor). transferItem() at src/core/effects/EffectApplier.ts:L44 moves the item. loadContent()/createInitial() supply the real ward names: practice block / Mateo.

## Outcome

- Signal: useful

## Source Nodes

- conversationTransfer
- announceItemInteraction
- transferItem
- resolveGameCommand
- loadContent
- createInitial