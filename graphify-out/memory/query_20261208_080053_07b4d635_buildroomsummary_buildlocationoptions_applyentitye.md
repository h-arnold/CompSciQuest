---
type: "query"
date: "2026-12-08T08:00:53.750803+00:00"
question: "buildRoomSummary buildLocationOptions applyEntityEffect areaChangeEvents EffectApplier World getRoom Room RoomDefinition neutralContext selectText canTraverse"
contributor: "graphify"
outcome: "useful"
source_nodes: ["buildRoomSummary", "applyEntityEffect", "areaChangeEvents", "EffectApplier", "RoomDefinition", "neutralContext", "selectText"]
---

# Q: buildRoomSummary buildLocationOptions applyEntityEffect areaChangeEvents EffectApplier World getRoom Room RoomDefinition neutralContext selectText canTraverse

## Answer

buildRoomSummary resolves ConditionalText via selectText(neutralContext) on normal and degraded paths; applyMovePlayer in MovePlayerEffect.ts captures previous copy, writes destination, then builds summary, returns roomEvent/previous/pair; EffectApplier delegates and appends areaChangeEvents(previous,pair) so life gate reads departed area; World.getRoom and core Room deleted.

## Outcome

- Signal: useful

## Source Nodes

- buildRoomSummary
- applyEntityEffect
- areaChangeEvents
- EffectApplier
- RoomDefinition
- neutralContext
- selectText