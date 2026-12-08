---
type: "query"
date: "2026-12-07T22:00:14.830960+00:00"
question: "HintSystem isReachableFromRoom sequenceForRoom sequenceForTarget HintSequence"
contributor: "graphify"
outcome: "useful"
source_nodes: ["HintSystem,isReachableFromRoom(),sequenceForRoom(),sequenceForTarget(),HintSequence"]
---

# Q: HintSystem isReachableFromRoom sequenceForRoom sequenceForTarget HintSequence

## Answer

Restored getById-first candidate order under isReachableFromRoom predicate in sequenceForRoom topic fallback via new internal sequenceForTopic helper in HintSystem.ts; all 46 focused hint tests pass.

## Outcome

- Signal: useful

## Source Nodes

- HintSystem,isReachableFromRoom(),sequenceForRoom(),sequenceForTarget(),HintSequence