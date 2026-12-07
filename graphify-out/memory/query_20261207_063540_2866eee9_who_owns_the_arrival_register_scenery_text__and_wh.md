---
type: "query"
date: "2026-12-07T06:35:40.251956+00:00"
question: "Who owns the arrival register scenery text, and where do stale copies of the verdict sentence remain?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["InteractionRules.ts", "SCENERY", "describeScenery()", "ArrivalScenery.test.ts", "ARRIVAL_PHRASES", "arrivalState()"]
---

# Q: Who owns the arrival register scenery text, and where do stale copies of the verdict sentence remain?

## Answer

SCENERY in src/core/commands/InteractionRules.ts (L25) is the sole code-owned scenery table; tests/turn/ArrivalScenery.test.ts pins the description through resolveScenery()/describeScenery(). The description was shortened to drop 'The verdict is attention not satisfied.' while keeping id scenery-arrival-register, roomId room-arrival and all aliases. Generated authored copies of the longer sentence remain in src/content/authored/rooms.ts (L25) and conversation-topics.ts until W6 regeneration; they must not be hand-edited.

## Outcome

- Signal: useful

## Source Nodes

- InteractionRules.ts
- SCENERY
- describeScenery()
- ArrivalScenery.test.ts
- ARRIVAL_PHRASES
- arrivalState()