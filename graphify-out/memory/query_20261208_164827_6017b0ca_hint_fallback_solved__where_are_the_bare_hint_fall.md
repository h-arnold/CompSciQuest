---
type: "query"
date: "2026-12-08T16:48:27.165945+00:00"
question: "hint-fallback-solved: where are the bare hint fallbacks and is there an existing solved-puzzle binding helper?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["sequenceForRoom()", "sequenceForTarget()", "sequenceForTopic()", "isBoundToSolvedPuzzle()"]
---

# Q: hint-fallback-solved: where are the bare hint fallbacks and is there an existing solved-puzzle binding helper?

## Answer

sequenceForRoom is at src/core/hints/HintSystem.ts L144 in the pre-change graph, with sequenceForTarget at L42 and sequenceForTopic at L121. No existing helper binds a ladder to a solved puzzle; the new private isBoundToSolvedPuzzle owns that rule. HintSystem stays one community, no new hub or cross-layer edge.

## Outcome

- Signal: useful

## Source Nodes

- sequenceForRoom()
- sequenceForTarget()
- sequenceForTopic()
- isBoundToSolvedPuzzle()