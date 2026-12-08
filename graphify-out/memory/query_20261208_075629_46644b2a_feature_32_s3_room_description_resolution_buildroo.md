---
type: "query"
date: "2026-12-08T07:56:29.528662+00:00"
question: "feature-32 S3 room description resolution buildRoomSummary move-player extraction World.getRoom deletion canonical nodes"
contributor: "graphify"
outcome: "useful"
source_nodes: ["buildRoomSummary() buildLocationOptions() applyEntityEffect() areaChangeEvents() ScoreTracker roomEntered() World .getRoom() .canTraverse() Room RoomDefinition initialBatch() lookHandler() neutralContext() selectText()"]
---

# Q: feature-32 S3 room description resolution buildRoomSummary move-player extraction World.getRoom deletion canonical nodes

## Answer

Canonical nodes for S3: buildRoomSummary() src/core/locations/index.ts L113, buildLocationOptions() L73, applyEntityEffect()/areaChangeEvents() src/core/effects/EffectApplier.ts L245/L206 (move-player extraction target MovePlayerEffect per conditional-text.md Read sites), initialBatch() src/application/game/viewBuilders.ts L17, lookHandler() src/core/commands/verbs/worldHandlers.ts L52, ScoreTracker roomEntered() src/core/scoring/ScoreTracker.ts L83, World/.getRoom()/.canTraverse() src/core/World.ts L11-L13, Room src/core/Room.ts L4, RoomDefinition src/content/RoomDefinition.ts L5, selectText()/neutralContext() src/core/rules/TextSelection.ts L11 / src/core/rules/ConditionContext.ts L25. CT-ROOM-13 deletes World.getRoom and Room; World keeps canTraverse.

## Outcome

- Signal: useful

## Source Nodes

- buildRoomSummary() buildLocationOptions() applyEntityEffect() areaChangeEvents() ScoreTracker roomEntered() World .getRoom() .canTraverse() Room RoomDefinition initialBatch() lookHandler() neutralContext() selectText()