---
type: "query"
date: "2026-12-07T20:14:22.678115+00:00"
question: "HintSystem autoCandidates sequenceForRoom hintTargetId checkHint authoredBundle"
contributor: "graphify"
outcome: "useful"
source_nodes: ["autoCandidates", "sequenceForRoom", "HintSystem", "authoredBundle"]
---

# Q: HintSystem autoCandidates sequenceForRoom hintTargetId checkHint authoredBundle

## Answer

Canonical defect site autoCandidates() at src/core/hints/HintSystem.ts L287 fires automatic puzzle hints globally on counter equality; canonical reachability test is sequenceForRoom() L102. Red tests in tests/hints/HintAutoRoomScope.test.ts: C-HA-03/E-HA-01 fail because the room-signal-vault crossing emits hint-tally-carries; C-HA-02/C-HA-04 guards pass. See .opencode/scratchpad/slices/hint-auto-room-scope/red-report.md

## Outcome

- Signal: useful

## Source Nodes

- autoCandidates
- sequenceForRoom
- HintSystem
- authoredBundle