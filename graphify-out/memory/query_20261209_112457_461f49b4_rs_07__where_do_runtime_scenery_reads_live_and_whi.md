---
type: "query"
date: "2026-12-09T11:24:57.427567+00:00"
question: "RS-07: where do runtime scenery reads live and which code-owned scenery remains?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["sceneryInRoom()", "sceneryOwnersIn()", "buildNameIndex()", "SCENERY", "sectionLightsText()"]
---

# Q: RS-07: where do runtime scenery reads live and which code-owned scenery remains?

## Answer

Runtime scenery reads flow InteractionRules.sceneryInRoom -> NameScoping.sceneryOwnersIn -> buildNameIndex, which reads only bundle.rooms.all[].scenery. Scenery.ts (SCENERY) and SectionLights.ts (sectionLightsText) were deleted; no src reference remains.

## Outcome

- Signal: useful

## Source Nodes

- sceneryInRoom()
- sceneryOwnersIn()
- buildNameIndex()
- SCENERY
- sectionLightsText()