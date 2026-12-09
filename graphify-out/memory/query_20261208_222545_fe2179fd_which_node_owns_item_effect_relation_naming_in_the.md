---
type: "query"
date: "2026-12-08T22:25:45.758101+00:00"
question: "Which node owns item-effect relation naming in the interaction graph?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["linksForEffect(),addItemEffectLink(),TargetedPutGraph.test.ts"]
---

# Q: Which node owns item-effect relation naming in the interaction graph?

## Answer

linksForEffect() in tools/content/graph/edges.ts owns the effect-to-relation mapping via addItemEffectLink(); TargetedPutGraph.test.ts is the canonical test seam.

## Outcome

- Signal: useful

## Source Nodes

- linksForEffect(),addItemEffectLink(),TargetedPutGraph.test.ts