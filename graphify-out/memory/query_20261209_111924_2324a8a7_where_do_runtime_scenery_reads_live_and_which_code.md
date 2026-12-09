---
type: "query"
date: "2026-12-09T11:19:24.818258+00:00"
question: "Where do runtime scenery reads live and which code-owned scenery modules are being deleted (RS-07)?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["SCENERY", "sectionLightsText()", "sceneryInRoom()", "resolveScenery()", "describeScenery()", "buildNameIndex()", "sceneryOwnersIn()"]
---

# Q: Where do runtime scenery reads live and which code-owned scenery modules are being deleted (RS-07)?

## Answer

Runtime scenery is read through sceneryInRoom/resolveScenery/describeScenery in src/core/commands/InteractionRules.ts, backed by buildNameIndex/sceneryOwnersIn in src/core/commands/NameScoping.ts. The legacy SCENERY table in src/core/commands/Scenery.ts and sectionLightsText in src/core/commands/SectionLights.ts are the code-owned surface being deleted; the nine entries now live on room cards as RoomDefinition.scenery.

## Outcome

- Signal: useful

## Source Nodes

- SCENERY
- sectionLightsText()
- sceneryInRoom()
- resolveScenery()
- describeScenery()
- buildNameIndex()
- sceneryOwnersIn()