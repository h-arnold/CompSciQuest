---
type: "query"
date: "2026-12-05T23:59:15.456637+00:00"
question: "Where do the retired Relay Hall route-clue prose fragments live after the direction-sentence retirement?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["roomEntryLines()", "ExitDefinition", "RESOLVED_ROOM_PROSE"]
---

# Q: Where do the retired Relay Hall route-clue prose fragments live after the direction-sentence retirement?

## Answer

The description keeps SET EVERY SWITCH, the painted route diagram sentence and the paper tape sentence. Each gate fact moved to the gated exit's shut stateText (Shut until the carries are counted / marks are filed / vault is signed off) and wayfinding to the exits list, rendered by roomEntryLines() as the generated location line. Pins updated in tests/turn/RoomEntryTranscript.test.ts and tests/effects/RoomEntryText.test.ts.

## Outcome

- Signal: useful

## Source Nodes

- roomEntryLines()
- ExitDefinition
- RESOLVED_ROOM_PROSE