---
type: "query"
date: "2026-12-08T11:27:49.862283+00:00"
question: "feature-32 browser QA conditional text buildRoomSummary resolveItemText formatEvent COMMAND_TABLE"
contributor: "graphify"
outcome: "useful"
source_nodes: ["buildRoomSummary(),resolveItemText(),formatEvent(),RoomSummary,ItemDefinition"]
---

# Q: feature-32 browser QA conditional text buildRoomSummary resolveItemText formatEvent COMMAND_TABLE

## Answer

Graph query located buildRoomSummary() src/core/locations/index.ts L115, resolveItemText() src/core/commands/ItemText.ts L24, formatEvent() src/ui/formatEvent.ts L51, RoomSummary src/core/events/GameEvent.ts L4, ItemDefinition src/content/ItemDefinition.ts L19; browser QA then confirmed room/item variants render with no union leakage.

## Outcome

- Signal: useful

## Source Nodes

- buildRoomSummary(),resolveItemText(),formatEvent(),RoomSummary,ItemDefinition