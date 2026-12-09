---
type: "query"
date: "2026-12-08T17:33:54.093424+00:00"
question: "How do the bare hint fallbacks skip a ladder bound to a solved puzzle, and how are the OR binding arms isolated in tests?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["isBoundToSolvedPuzzle(),sequenceForRoom(),sequenceForTopic()"]
---

# Q: How do the bare hint fallbacks skip a ladder bound to a solved puzzle, and how are the OR binding arms isolated in tests?

## Answer

isBoundToSolvedPuzzle() (src/core/hints/HintSystem.ts L127) binds a ladder when puzzle.hintSequenceId equals the ladder id OR the ladder targets the puzzle id, and skips it only when that puzzle's persisted phase is solved. sequenceForRoom() L173 applies it to the direct fallback and sequenceForTopic() L147 to every topic candidate. HRT-31 isolates the hintSequenceId arm (targets exclude the puzzle), HRT-32 isolates the targets arm (the puzzle declares another ladder), HRT-33 guards an unbound ladder so it still answers.

## Outcome

- Signal: useful

## Source Nodes

- isBoundToSolvedPuzzle(),sequenceForRoom(),sequenceForTopic()