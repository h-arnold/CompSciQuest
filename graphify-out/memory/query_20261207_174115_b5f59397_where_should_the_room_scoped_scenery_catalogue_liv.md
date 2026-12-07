---
type: "query"
date: "2026-12-07T17:41:15.793187+00:00"
question: "Where should the room-scoped scenery catalogue live when InteractionRules.ts is split by responsibility for the 600-line cap?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["SCENERY", "SceneryDefinition", "InteractionRules.ts", "resolveScenery()", "isSceneryVisible()", "describeScenery()", "sceneryDisplayName()", "sceneryInRoom()", "flagEffects()"]
---

# Q: Where should the room-scoped scenery catalogue live when InteractionRules.ts is split by responsibility for the 600-line cap?

## Answer

Move only the data: SceneryDefinition and SCENERY live in src/core/commands/Scenery.ts (98 lines). InteractionRules.ts keeps every exported function (resolveScenery, isSceneryVisible, describeScenery, sceneryDisplayName) plus the private sceneryInRoom, imports the catalogue, and is 518 lines. Restore flagEffects() and use it at both call sites.

## Outcome

- Signal: useful

## Source Nodes

- SCENERY
- SceneryDefinition
- InteractionRules.ts
- resolveScenery()
- isSceneryVisible()
- describeScenery()
- sceneryDisplayName()
- sceneryInRoom()
- flagEffects()