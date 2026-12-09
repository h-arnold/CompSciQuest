---
type: "query"
date: "2026-12-09T12:39:33.419224+00:00"
question: "Where do the scenery reference checks live for the content-ids gate and the interaction graph?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["checkContentIds(),duplicateFindings(),aliasFindings(),prefixFindings(),hintTargetFindings(),targetedUseFindings(),emitNodes(),emitTableEdges(),sceneryOf()"]
---

# Q: Where do the scenery reference checks live for the content-ids gate and the interaction graph?

## Answer

The content-ids gate is checkContentIds() in tools/content/gates/contentIds.ts, composed from duplicateFindings(), aliasFindings(), prefixFindings() and hintTargetFindings(); targetedUses references are validated by targetedUseFindings() in tools/content/gates/common.ts. The interaction graph emits catalogue nodes with emitNodes() in tools/content/graph/nodes.ts and interaction-table edges with emitTableEdges() in tools/content/graph/tables.ts, while card scenery is adapted by sceneryOf() in tools/content/adapt.ts.

## Outcome

- Signal: useful

## Source Nodes

- checkContentIds(),duplicateFindings(),aliasFindings(),prefixFindings(),hintTargetFindings(),targetedUseFindings(),emitNodes(),emitTableEdges(),sceneryOf()