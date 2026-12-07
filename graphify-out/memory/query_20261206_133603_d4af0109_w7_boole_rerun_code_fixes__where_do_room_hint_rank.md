---
type: "query"
date: "2026-12-06T13:36:03.614088+00:00"
question: "w7-boole-rerun-code-fixes: where do room hint ranking and bare put resolution live?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["sequenceForRoom(),putCommand(),resolvePair(),fallbackPair(),sequenceForTarget(),nextLevel()"]
---

# Q: w7-boole-rerun-code-fixes: where do room hint ranking and bare put resolution live?

## Answer

sequenceForRoom() in src/core/hints/HintSystem.ts ranks active puzzle ladders by counter only; putCommand() in src/application/commandResolution.ts splits the bare form with fallbackPair() on the last token instead of resolvePair(). Tests: tests/hints/HintRoomRanking.test.ts, tests/parser/PutBareFormResolution.test.ts.

## Outcome

- Signal: useful

## Source Nodes

- sequenceForRoom(),putCommand(),resolvePair(),fallbackPair(),sequenceForTarget(),nextLevel()