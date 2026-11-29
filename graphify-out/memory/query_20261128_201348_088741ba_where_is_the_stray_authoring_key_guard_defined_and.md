---
type: "query"
date: "2026-11-28T20:13:48.002534+00:00"
question: "Where is the stray authoring-key guard defined and is AUTHORING_KEYS the sole owner?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["AUTHORING_KEYS,strayFindings"]
---

# Q: Where is the stray authoring-key guard defined and is AUTHORING_KEYS the sole owner?

## Answer

AUTHORING_KEYS at tools/content/schema.ts L80 is the only definition; strayFindings at L289 consumes it and the only stray-key message is emitted there. No parallel owner.

## Outcome

- Signal: useful

## Source Nodes

- AUTHORING_KEYS,strayFindings