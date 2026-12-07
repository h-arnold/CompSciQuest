---
type: "query"
date: "2026-12-06T14:51:30.790684+00:00"
question: "How does the Boole room-tier hint ranking and shown-level advance behave on the Servants' Hall and Back Stairs?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["sequenceForRoom(),nextLevel(),shouldReplace(),HintSequence"]
---

# Q: How does the Boole room-tier hint ranking and shown-level advance behave on the Servants' Hall and Back Stairs?

## Answer

sequenceForRoom() in src/core/hints/HintSystem.ts ranks a room-targeted ladder above a topic-only ladder even with a smaller stuck counter, and nextLevel() skips shown levels so a shown level advances to the next unlocked level or returns the bounded Not yet reply when locked. Evidence: tests/hints/BooleHintLadders.test.ts (A, B, C all green) and .opencode/scratchpad/slices/w7-boole-final-hint/evidence-report.md.

## Outcome

- Signal: useful

## Source Nodes

- sequenceForRoom(),nextLevel(),shouldReplace(),HintSequence