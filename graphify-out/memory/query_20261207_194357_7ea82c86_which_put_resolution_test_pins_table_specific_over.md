---
type: "query"
date: "2026-12-07T19:43:57.471842+00:00"
question: "Which put resolution test pins table-specific over card-wildcard after the chute migration?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["putInteraction(),PUT_INTERACTIONS,TargetedPutResolution.test.ts,PutInteractionOutcome"]
---

# Q: Which put resolution test pins table-specific over card-wildcard after the chute migration?

## Answer

TP-RES-02 in tests/turn/TargetedPutResolution.test.ts, re-pointed at the surviving rogue-thread PUT_INTERACTIONS row (itemId item-rogue-thread, targetId item-counterfoil-drawer, roomId room-endless-selvedge). putInteraction() in src/core/commands/InteractionRules.ts ranks card specific, table specific, card wildcard, table wildcard; the test declares the target as a synthetic item with a card wildcard row and asserts the table row's exact flag/text effects with no expanded removal.

## Outcome

- Signal: useful

## Source Nodes

- putInteraction(),PUT_INTERACTIONS,TargetedPutResolution.test.ts,PutInteractionOutcome