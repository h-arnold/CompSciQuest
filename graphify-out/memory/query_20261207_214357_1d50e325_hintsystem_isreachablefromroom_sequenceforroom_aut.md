---
type: "query"
date: "2026-12-07T21:43:57.288745+00:00"
question: "HintSystem isReachableFromRoom sequenceForRoom autoCandidates HintSequence ContentBundle rooms getById"
contributor: "graphify"
outcome: "useful"
source_nodes: ["HintSystem,isReachableFromRoom(),sequenceForRoom(),autoCandidates(),HintSequence,ContentBundle,rooms"]
---

# Q: HintSystem isReachableFromRoom sequenceForRoom autoCandidates HintSequence ContentBundle rooms getById

## Answer

Canonical restrictive-predicate site is isReachableFromRoom() in src/core/hints/HintSystem.ts L98, consumed by sequenceForRoom() L116 and autoCandidates() L298; room resolution owner is ContentBundle.rooms (src/content/ContentBundle.ts L18/L21) via Catalogue.getById (src/content/Catalogue.ts L4). One predicate change covers explicit and automatic puzzle paths; quiz branch stays unfiltered per plan section 3 point 4.

## Outcome

- Signal: useful

## Source Nodes

- HintSystem,isReachableFromRoom(),sequenceForRoom(),autoCandidates(),HintSequence,ContentBundle,rooms