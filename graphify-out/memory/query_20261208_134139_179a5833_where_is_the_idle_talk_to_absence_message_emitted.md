---
type: "query"
date: "2026-12-08T13:41:39.970454+00:00"
question: "Where is the idle talk-to absence message emitted?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["handleIdleTopic()", "isActorOutOfRoom()", "hasRequiredRoomEvidence()"]
---

# Q: Where is the idle talk-to absence message emitted?

## Answer

handleIdleTopic in TopicResponse.ts returns silently when no default topic exists, so the absence message is not emitted on the idle path; the absence predicate is isActorOutOfRoom with hasRequiredRoomEvidence in TopicSelection.ts. Red test NPC-PRESENCE-02 covers it.

## Outcome

- Signal: useful

## Source Nodes

- handleIdleTopic()
- isActorOutOfRoom()
- hasRequiredRoomEvidence()