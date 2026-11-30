---
type: "query"
date: "2026-11-30T11:42:42.380895+00:00"
question: "Which canonical nodes own the authored room, quiz and count fixtures that pin stale Switchyard IDs after the Relay Tower card regeneration?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["ContentBundle", "authoredBundle", "RoomSummary", "activeQuizState", "zone1CardSet"]
---

# Q: Which canonical nodes own the authored room, quiz and count fixtures that pin stale Switchyard IDs after the Relay Tower card regeneration?

## Answer

Start at authoredBundle in tests/fixtures/authored.ts and ContentBundle in src/content/ContentBundle.ts. Room summaries come from RoomSummary in src/core/events/GameEvent.ts via summaryOf(). Quiz passMark and questionCount come from the generated quizzes bundle through activeQuizState(). The whole-set counts are read from the generated bundles, not the cards by hand. Re-anchor stale room IDs to room-relay-hall and room-switch-gallery, the retired entry interface to room-relay-dock, and the hint count to 19.

## Outcome

- Signal: useful

## Source Nodes

- ContentBundle
- authoredBundle
- RoomSummary
- activeQuizState
- zone1CardSet