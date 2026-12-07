---
type: "query"
date: "2026-12-06T21:41:48.741956+00:00"
question: "Which symbols own the chute destructive-put puzzle item protection?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["putRefusal()", "isItemRequiredByUnsolvedPuzzle()", "interactionFlagsForItem()", "PROTECTED_ITEM_REFUSAL"]
---

# Q: Which symbols own the chute destructive-put puzzle item protection?

## Answer

putRefusal() at src/core/commands/verbs/index.ts L288 calls isItemRequiredByUnsolvedPuzzle() at src/core/commands/PuzzleItemProtection.ts L24, which compares unsolved puzzle requirement flags with interactionFlagsForItem() at src/core/commands/InteractionRules.ts L135; PROTECTED_ITEM_REFUSAL is at PuzzleItemProtection.ts L9.

## Outcome

- Signal: useful

## Source Nodes

- putRefusal()
- isItemRequiredByUnsolvedPuzzle()
- interactionFlagsForItem()
- PROTECTED_ITEM_REFUSAL