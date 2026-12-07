---
type: "query"
date: "2026-12-06T22:51:54.499918+00:00"
question: "Where is the indirect chute protection closure tested and which node owns it?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["isItemRequiredByUnsolvedPuzzle(), interactionFlagsForItem(), PUT_INTERACTIONS, ConversationTopic, Quiz"]
---

# Q: Where is the indirect chute protection closure tested and which node owns it?

## Answer

Red-first tests live in tests/rules/PuzzleItemProtection.test.ts (BSP-PROTECT-02..07) and tests/turn/RubbishChutePut.test.ts (RC-PUT-12..17); the protection decision is owned by isItemRequiredByUnsolvedPuzzle() in src/core/commands/PuzzleItemProtection.ts L24, fed by interactionFlagsForItem() in src/core/commands/InteractionRules.ts L135.

## Outcome

- Signal: useful

## Source Nodes

- isItemRequiredByUnsolvedPuzzle(), interactionFlagsForItem(), PUT_INTERACTIONS, ConversationTopic, Quiz