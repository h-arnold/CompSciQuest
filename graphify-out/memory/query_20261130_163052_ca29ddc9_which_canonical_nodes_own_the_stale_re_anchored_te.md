---
type: "query"
date: "2026-11-30T16:30:52.931699+00:00"
question: "Which canonical nodes own the stale re-anchored tests for w6-lexicon-dome W6-01 zone1CardSet accepted card set, W6-12/W6-13 room-1-2-concourse RoomEntryTranscript, W6-13/W6-14 AuthoredWinPath W7R-QUIZ-01 hub east/loft west dome hop?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["zone1CardSet(),AcceptedContentHandoff.test.ts,RoomEntryTranscript.test.ts,roomEntryLines(),RoomSummary,AuthoredWinPath.test.ts,AuthoredWinPathRun.ts,ContentBundle"]
---

# Q: Which canonical nodes own the stale re-anchored tests for w6-lexicon-dome W6-01 zone1CardSet accepted card set, W6-12/W6-13 room-1-2-concourse RoomEntryTranscript, W6-13/W6-14 AuthoredWinPath W7R-QUIZ-01 hub east/loft west dome hop?

## Answer

zone1CardSet() tests/fixtures/zone1.ts re-anchored adding 1-2-concourse/npcs.yaml + rooms.yaml sorted; W6H-CARDS-01 AcceptedContentHandoff twenty-six; RoomEntryTranscript ROOM-TEXT-04/E2E-1 + room-1-2-concourse dome hop east->dome->room-relay-dock west->dome->room-network-hub; AuthoredWinPath W7R-QUIZ-01 step1 east->room-1-2-concourse->room-relay-dock, step16 west->room-1-2-concourse->room-network-hub; canonical docs/content/walkthrough.md C2.12 C2.13 step1 step16 §4.1; docs/content/1-2-concourse; docs/content/network-hub/rooms.yaml; src generated ContentBundle.

## Outcome

- Signal: useful

## Source Nodes

- zone1CardSet(),AcceptedContentHandoff.test.ts,RoomEntryTranscript.test.ts,roomEntryLines(),RoomSummary,AuthoredWinPath.test.ts,AuthoredWinPathRun.ts,ContentBundle