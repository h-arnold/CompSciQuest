---
type: "query"
date: "2026-12-07T00:23:48.907476+00:00"
question: "EXIT-PROTECT: where should exit preconditions seed puzzle item protection, and does an existing owner compute visited rooms?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["PuzzleItemProtection.ts", "requiredFlags()", "isItemRequiredByUnsolvedPuzzle()", "Precondition", "Exit", "Room", "closeOverProducers()", "flagProducers()", "Condition", "RubbishChutePut.test.ts"]
---

# Q: EXIT-PROTECT: where should exit preconditions seed puzzle item protection, and does an existing owner compute visited rooms?

## Answer

PuzzleItemProtection.ts owns the needed set: seedExitPreconditions() unions state.progress[].visitedRooms with state.player.position.roomId, walks every unvisited exit's preconditions through the existing requiredFlags(), then reuses closeOverProducers() and interactionFlagsForItem(). No existing helper computes that union; ConditionEvaluator's visited-room case checks one condition against progress rows only and excludes the current room, so it is not reusable.

## Outcome

- Signal: useful

## Source Nodes

- PuzzleItemProtection.ts
- requiredFlags()
- isItemRequiredByUnsolvedPuzzle()
- Precondition
- Exit
- Room
- closeOverProducers()
- flagProducers()
- Condition
- RubbishChutePut.test.ts