---
type: "query"
date: "2026-12-10T11:25:53.095219+00:00"
question: "flagsSetBy hasPendingRowFlag targetedPuts isItemRequiredByUnsolvedPuzzle"
contributor: "graphify"
outcome: "useful"
source_nodes: ["flagsSetBy", "hasPendingRowFlag", "isItemRequiredByUnsolvedPuzzle", "targetedPuts"]
---

# Q: flagsSetBy hasPendingRowFlag targetedPuts isItemRequiredByUnsolvedPuzzle

## Answer

v2 targeted-pair protection reuses flagsSetBy() (TopicFlags L10) and the canonical targetedPuts field; hasPendingRowFlag() lives in PuzzleItemProtection and is reached by both give and put consumers through isItemRequiredByUnsolvedPuzzle(). No duplicate predicate.

## Outcome

- Signal: useful

## Source Nodes

- flagsSetBy
- hasPendingRowFlag
- isItemRequiredByUnsolvedPuzzle
- targetedPuts