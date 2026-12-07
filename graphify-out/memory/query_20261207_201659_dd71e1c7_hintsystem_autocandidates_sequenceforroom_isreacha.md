---
type: "query"
date: "2026-12-07T20:16:59.416864+00:00"
question: "HintSystem autoCandidates sequenceForRoom isReachableFromRoom hint auto room scope"
contributor: "graphify"
outcome: "useful"
source_nodes: ["isReachableFromRoom()", "autoCandidates()", "sequenceForRoom()", "HintSystem"]
---

# Q: HintSystem autoCandidates sequenceForRoom isReachableFromRoom hint auto room scope

## Answer

hint-auto-room-scope: isReachableFromRoom() extracted in src/core/hints/HintSystem.ts L98, shared by sequenceForRoom() L132 and autoCandidates() puzzle loop L352; degree 3 (contains + 2 calls, same file/community), no new hub or cross-layer edge; god-nodes top 10 unchanged, no HintSystem entry. C-HA-03/E-HA-01 green, guards C-HA-02/C-HA-04 and QUIZ-HINT-09 stay green.

## Outcome

- Signal: useful

## Source Nodes

- isReachableFromRoom()
- autoCandidates()
- sequenceForRoom()
- HintSystem