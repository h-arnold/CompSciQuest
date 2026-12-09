---
type: "query"
date: "2026-12-09T02:04:41.182072+00:00"
question: "Where is the one scenery candidate source and how does the runtime resolver get its tiers?"
contributor: "graphify"
outcome: "useful"
---

# Q: Where is the one scenery candidate source and how does the runtime resolver get its tiers?

## Answer

NameScoping.sceneryOwnersIn reads the SCENERY table-backed index, and InteractionRules.sceneryCandidates/resolveScenery plus isSceneryVisible/describeScenery/sceneryDisplayName all query it; no other module imports SCENERY. resolveScopedName reads roomId/worldId/areaId from state.player.position, while locationTiers remains for the index build and gates.

## Outcome

- Signal: useful