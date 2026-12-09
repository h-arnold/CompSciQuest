---
type: "query"
date: "2026-12-09T13:04:12.604677+00:00"
question: "where do the scenery reference checks live for the S4b scenery-gates slice?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["checkContentIds", "aliasFindings", "hintTargetFindings", "emitNodes", "sceneryOf"]
---

# Q: where do the scenery reference checks live for the S4b scenery-gates slice?

## Answer

contentIds.ts/aliases.ts/scenery.ts own the gate copies; nodes.ts emits scenery nodes; the table acts-on edge is owned by graph/tables.ts and the hint target set by gates/hint.ts, both outside the brief's permitted paths.

## Outcome

- Signal: useful

## Source Nodes

- checkContentIds
- aliasFindings
- hintTargetFindings
- emitNodes
- sceneryOf