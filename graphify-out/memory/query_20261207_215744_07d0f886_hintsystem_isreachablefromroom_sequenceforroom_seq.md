---
type: "query"
date: "2026-12-07T21:57:44.464517+00:00"
question: "HintSystem isReachableFromRoom sequenceForRoom sequenceForTarget HintSequence"
contributor: "graphify"
outcome: "useful"
source_nodes: ["HintSystem,isReachableFromRoom(),sequenceForRoom(),sequenceForTarget(),HintSequence"]
---

# Q: HintSystem isReachableFromRoom sequenceForRoom sequenceForTarget HintSequence

## Answer

Canonical topic-fallback precedence owner is sequenceForRoom() in src/core/hints/HintSystem.ts L121; sequenceForTarget() L42 is the getById-first resolution retained for the fix; isReachableFromRoom() L100 is the shared predicate. New HRT-06 revision tests live in tests/hints/HintTopicFallbackPrecedence.test.ts because HintRoomTargets.test.ts is at the 600-line cap.

## Outcome

- Signal: useful

## Source Nodes

- HintSystem,isReachableFromRoom(),sequenceForRoom(),sequenceForTarget(),HintSequence