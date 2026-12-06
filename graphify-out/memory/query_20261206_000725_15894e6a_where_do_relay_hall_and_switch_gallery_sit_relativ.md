---
type: "query"
date: "2026-12-06T00:07:25.684449+00:00"
question: "Where do Relay Hall and Switch Gallery sit relative to the Relay Dock, and how is the location line built?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["buildLocationOptions", "noteForState", "locationLine", "room-relay-dock", "room-switch-gallery", "room-relay-hall"]
---

# Q: Where do Relay Hall and Switch Gallery sit relative to the Relay Dock, and how is the location line built?

## Answer

Interactions graph path query located the room chain room-relay-dock -> room-switch-gallery -> room-relay-hall (EXTRACTED exits-to); browser QA confirmed by playing: take key at the dock, up to the gallery, use key on lever, up to the hall. Code graph located buildLocationOptions()/noteForState() in src/core/locations/index.ts and locationLine() in src/core/RoomText.ts for the rendered line contract.

## Outcome

- Signal: useful

## Source Nodes

- buildLocationOptions
- noteForState
- locationLine
- room-relay-dock
- room-switch-gallery
- room-relay-hall