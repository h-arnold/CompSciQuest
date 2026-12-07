---
type: "query"
date: "2026-12-07T07:14:11.624585+00:00"
question: "Which node owns the arrival scenery text and alias resolution pinned by tests/turn/ArrivalScenery.test.ts?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["SCENERY", "resolveScenery()", "describeScenery()", "NameResolver", "ArrivalScenery.test.ts"]
---

# Q: Which node owns the arrival scenery text and alias resolution pinned by tests/turn/ArrivalScenery.test.ts?

## Answer

InteractionRules.ts::SCENERY (src/core/commands/InteractionRules.ts L25) holds the arrival aliases and description; resolveScenery() (L155) and describeScenery() (L174) are the canonical resolution and text owners, with NameResolver.ts L53 falling back to resolveScenery. Update ARRIVAL_SCENERY_TEXT in tests/turn/ArrivalScenery.test.ts and cover all six aliases plus the look at examine alias.

## Outcome

- Signal: useful

## Source Nodes

- SCENERY
- resolveScenery()
- describeScenery()
- NameResolver
- ArrivalScenery.test.ts