---
type: "query"
date: "2026-12-05T22:01:33.203308+00:00"
question: "Where are room summary/room-entry rendering owners (RoomSummary, roomEntryLines, formatEvent, initialBatch, describeRoom, EffectApplier roomSummary, TurnContext, World/createWorld) for generated location options?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["RoomSummary,roomEntryLines,formatEvent,EffectApplier,initialBatch,describeRoom,buildLocationOptions,TurnContext,World,createWorld"]
---

# Q: Where are room summary/room-entry rendering owners (RoomSummary, roomEntryLines, formatEvent, initialBatch, describeRoom, EffectApplier roomSummary, TurnContext, World/createWorld) for generated location options?

## Answer

RoomSummary is in src/core/events/GameEvent.ts; roomEntryLines in src/core/RoomText.ts; formatEvent in src/ui/formatEvent.ts renders room-entered via roomEntryLines; initialBatch in src/application/game/viewBuilders.ts built RoomSummary manually; EffectApplier.roomSummary built it locally; describeRoom in src/core/commands/verbs/index.ts built roomEntryLines from exits; Game wires createWorld and TurnContext. Reused buildLocationOptions/buildRoomSummary in src/core/locations and shared roomEntryLines; no duplicate owner needed.

## Outcome

- Signal: useful

## Source Nodes

- RoomSummary,roomEntryLines,formatEvent,EffectApplier,initialBatch,describeRoom,buildLocationOptions,TurnContext,World,createWorld