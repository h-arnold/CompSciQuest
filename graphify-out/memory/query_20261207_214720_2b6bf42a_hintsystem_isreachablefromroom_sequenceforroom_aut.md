---
type: "query"
date: "2026-12-07T21:47:20.465152+00:00"
question: "HintSystem isReachableFromRoom sequenceForRoom autoCandidates HintSequence ContentBundle rooms getById"
contributor: "graphify"
outcome: "useful"
source_nodes: ["HintSystem,isReachableFromRoom(),sequenceForRoom(),autoCandidates(),HintSequence,ContentBundle,rooms"]
---

# Q: HintSystem isReachableFromRoom sequenceForRoom autoCandidates HintSequence ContentBundle rooms getById

## Answer

Bundle-based restrictive isReachableFromRoom in src/core/hints/HintSystem.ts (L100) consumed by sequenceForRoom candidate filter and topic fallback and autoCandidates puzzle loop; ContentBundle.rooms Catalogue getById is the room-resolution owner. Fixture HRT-01..11 green, authored HRT-12/13/14 still red pre-content as expected.

## Outcome

- Signal: useful

## Source Nodes

- HintSystem,isReachableFromRoom(),sequenceForRoom(),autoCandidates(),HintSequence,ContentBundle,rooms