---
type: "query"
date: "2026-12-09T06:28:37.822040+00:00"
question: "Where is autoOfferAfter declared in HintRoomTargets.test.ts?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["ladder(),HintRoomTargets.test.ts,HintSequence"]
---

# Q: Where is autoOfferAfter declared in HintRoomTargets.test.ts?

## Answer

In the ladder() helper options type at tests/hints/HintRoomTargets.test.ts L55; removed the redundant '| undefined' to satisfy sonarjs/no-redundant-optional.

## Outcome

- Signal: useful

## Source Nodes

- ladder(),HintRoomTargets.test.ts,HintSequence