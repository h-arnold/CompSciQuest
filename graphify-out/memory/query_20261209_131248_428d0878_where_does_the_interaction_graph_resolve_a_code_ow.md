---
type: "query"
date: "2026-12-09T13:12:48.347961+00:00"
question: "where does the interaction graph resolve a code-owned table row targeting card scenery?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["emitTableEdges", "addLink", "emitSceneryNodes"]
---

# Q: where does the interaction graph resolve a code-owned table row targeting card scenery?

## Answer

tools/content/graph/tables.ts::emitTableEdges owns the injected InteractionGraphSources rows: a specific row emits acts-on from its item anchor to targetId, and addLink drops a target with no node. Card scenery nodes come from graph/nodes.ts::emitSceneryNodes.

## Outcome

- Signal: useful

## Source Nodes

- emitTableEdges
- addLink
- emitSceneryNodes