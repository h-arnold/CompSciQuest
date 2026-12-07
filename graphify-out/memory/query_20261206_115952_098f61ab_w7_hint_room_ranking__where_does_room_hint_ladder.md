---
type: "query"
date: "2026-12-06T11:59:52.583783+00:00"
question: "w7-hint-room-ranking: where does room hint ladder ranking live and who owns turns-since counters?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["sequenceForRoom(),sequenceForTarget(),HintSystem,PuzzleSystem"]
---

# Q: w7-hint-room-ranking: where does room hint ladder ranking live and who owns turns-since counters?

## Answer

sequenceForRoom() in src/core/hints/HintSystem.ts ranks room-reachable active puzzle ladders by turns-since:<puzzleId>; sequenceForTarget() resolves ladders; PuzzleSystem writes the turns-since counter. Moving the direct room lookup after the counter loop matches hints.md §3.

## Outcome

- Signal: useful

## Source Nodes

- sequenceForRoom(),sequenceForTarget(),HintSystem,PuzzleSystem