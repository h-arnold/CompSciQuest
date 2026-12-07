---
type: "query"
date: "2026-12-06T13:42:45.842594+00:00"
question: "Which existing nodes own room hint ranking and bare put resolution?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["sequenceForRoom()", "HintSystem", "putCommand()", "resolvePair()", "resolveTokenPair()", "CommandTable.ts"]
---

# Q: Which existing nodes own room hint ranking and bare put resolution?

## Answer

sequenceForRoom()/HintSystem in src/core/hints/HintSystem.ts owns room ranking; putCommand() reuses resolvePair() and resolveTokenPair() in src/application/commandResolution.ts for the bare and preposition forms; fallbackPair() was removed as unused.

## Outcome

- Signal: useful

## Source Nodes

- sequenceForRoom()
- HintSystem
- putCommand()
- resolvePair()
- resolveTokenPair()
- CommandTable.ts