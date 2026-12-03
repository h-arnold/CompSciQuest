---
type: "query"
date: "2026-12-02T22:06:29.893201+00:00"
question: "Bypass audit: is there a second built-in give transfer or show display-line owner outside conversationTransfer()?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["conversationTransfer()", "announceItemInteraction()", "transferItem()", "EffectApplier", "itemFirstGiveShow()", "npcHandler()"]
---

# Q: Bypass audit: is there a second built-in give transfer or show display-line owner outside conversationTransfer()?

## Answer

No. conversationTransfer() at TopicResponse.ts:L147 is the sole built-in give/show transfer gate; announceItemInteraction() at L176 owns both display and handover lines; transferItem() at EffectApplier.ts:L44 is the sole mutator. Source search of fromOwnerId: 'player', kind: 'transfer-item', 'You show'/'You hand' found only put/take handlers, world grant/remove and give/show topic matching — distinct responsibilities. Rebuilt graph after graphify update . has each canonical label once and no new hub, cross-layer edge or cycle from this slice.

## Outcome

- Signal: useful

## Source Nodes

- conversationTransfer()
- announceItemInteraction()
- transferItem()
- EffectApplier
- itemFirstGiveShow()
- npcHandler()