---
type: "query"
date: "2026-12-09T17:14:39.029286+00:00"
question: "ENGINE_PRODUCED_PREFIXES unlocked: flagGraph tables emitEngineVerbEdges isEngineProduced"
contributor: "graphify"
outcome: "useful"
source_nodes: ["ENGINE_PRODUCED_PREFIXES", "flagGraph.ts", "tables.ts"]
---

# Q: ENGINE_PRODUCED_PREFIXES unlocked: flagGraph tables emitEngineVerbEdges isEngineProduced

## Answer

Two duplicate declarations confirmed (gates/flagGraph.ts L16, graph/tables.ts L35). Canonical owner is graph/tables.ts per content-toolchain.md §8 (graph carries the code-owned producers the flag-graph gate consumes); flagGraph now imports it. Value unchanged: ['unlocked:'].

## Outcome

- Signal: useful

## Source Nodes

- ENGINE_PRODUCED_PREFIXES
- flagGraph.ts
- tables.ts