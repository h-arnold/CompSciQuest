---
type: "query"
date: "2026-12-02T22:02:32.307091+00:00"
question: "Where is the canonical give-only transfer gate and the item display line owned for show/give?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["conversationTransfer()", "transferItem()", "itemFirstGiveShow()", "conversationCommand()", "resolveGameCommand()", "isGiveShowMatch()", "hasObjectMatch()", "selectTopic()", "npcHandler()", "announceHandover()"]
---

# Q: Where is the canonical give-only transfer gate and the item display line owned for show/give?

## Answer

conversationTransfer() at src/core/npcs/conversation-flow/TopicResponse.ts:L147 is the built-in transfer gate; transferItem() at src/core/effects/EffectApplier.ts:L44 is the sole mutator; itemFirstGiveShow()/conversationCommand()/resolveGameCommand() in src/application/commandResolution.ts:L166/L181/L386 normalise both verb orders; isGiveShowMatch()/hasObjectMatch()/selectTopic() in src/core/npcs/TopicSelection.ts:L43/L63/L256 select the topic; npcHandler() at src/core/commands/verbs/npcHandlers.ts:L22 dispatches. Graph is stale: it still lists announceHandover() at TopicResponse.ts:L175; current source has announceItemInteraction().

## Outcome

- Signal: useful

## Source Nodes

- conversationTransfer()
- transferItem()
- itemFirstGiveShow()
- conversationCommand()
- resolveGameCommand()
- isGiveShowMatch()
- hasObjectMatch()
- selectTopic()
- npcHandler()
- announceHandover()
- EffectApplier
- GiveShowMatch