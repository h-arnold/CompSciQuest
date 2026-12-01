---
type: "query"
date: "2026-12-01T08:22:35.317647+00:00"
question: "Why did the W7PM-06 hint ladder report exhaustion at turns-since 3?"
contributor: "graphify"
outcome: "corrected"
source_nodes: ["HintSystem", "sequenceForRoom()", "nextLevel()", "explicitHint()"]
---

# Q: Why did the W7PM-06 hint ladder report exhaustion at turns-since 3?

## Answer

The room context resolved to the first ladder sharing the programming-constructs topic, hint-threading-order, not hint-weft-tally. Active puzzle targets now select the ladder within the room context; locked first level and exhausted ladder are distinct replies.

## Outcome

- Signal: corrected

## Source Nodes

- HintSystem
- sequenceForRoom()
- nextLevel()
- explicitHint()