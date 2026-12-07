---
type: "query"
date: "2026-12-07T17:09:30.363828+00:00"
question: "TP-S2: where do card-authored targetedPuts rows resolve, guard affected items and attribute produced flags?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["putInteraction()", "PutInteractionOutcome", "putHandler()", "putRefusal()", "interactionFlagsForItem()", "flagProducers()", "isItemRequiredByUnsolvedPuzzle()"]
---

# Q: TP-S2: where do card-authored targetedPuts rows resolve, guard affected items and attribute produced flags?

## Answer

putInteraction() in InteractionRules.ts gathers target-card rows, normalises them into PutInteraction and ranks card specific > table specific > card wildcard > table wildcard. isDestructive and affectedItemIds are computed there; putHandler()/putRefusal() in itemHandlers.ts guards every affected item with isItemRequiredByUnsolvedPuzzle(). interactionFlagsForItem() attributes a specific row's set-flag effects to its itemId only; flagProducers() stays unchanged.

## Outcome

- Signal: useful

## Source Nodes

- putInteraction()
- PutInteractionOutcome
- putHandler()
- putRefusal()
- interactionFlagsForItem()
- flagProducers()
- isItemRequiredByUnsolvedPuzzle()