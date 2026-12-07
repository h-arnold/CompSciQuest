---
type: "query"
date: "2026-12-07T07:17:19.559568+00:00"
question: "Which node owns the arrival scenery text and aliases for room-arrival?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["SCENERY", "resolveScenery()", "describeScenery()", "hasMatchingName()", "ArrivalScenery.test.ts"]
---

# Q: Which node owns the arrival scenery text and aliases for room-arrival?

## Answer

SCENERY in src/core/commands/InteractionRules.ts owns the single scenery-arrival-register entry; resolveScenery() and describeScenery() read it; hasMatchingName() folds aliases. The description renamed to the attendance-record wording; aliases unchanged.

## Outcome

- Signal: useful

## Source Nodes

- SCENERY
- resolveScenery()
- describeScenery()
- hasMatchingName()
- ArrivalScenery.test.ts