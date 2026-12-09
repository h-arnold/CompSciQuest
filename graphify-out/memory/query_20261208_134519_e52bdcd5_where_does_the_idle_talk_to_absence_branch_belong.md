---
type: "query"
date: "2026-12-08T13:45:19.860267+00:00"
question: "Where does the idle talk-to absence branch belong when no default topic answers, and which helpers own it?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["handleIdleTopic()", "isActorOutOfRoom()", "hasRequiredRoomEvidence()", "findDefaultTopic()", "applyAll()"]
---

# Q: Where does the idle talk-to absence branch belong when no default topic answers, and which helpers own it?

## Answer

handleIdleTopic() in src/core/npcs/conversation-flow/TopicResponse.ts should call the same absence branch as the give/show path: isActorOutOfRoom() (src/core/npcs/TopicSelection.ts L210) then applyAll([{kind:'message',text:'You cannot see that here.'}], applier, events). Extracted one speakAbsence() helper reused by handleConversationTopic() and handleIdleTopic().

## Outcome

- Signal: useful

## Source Nodes

- handleIdleTopic()
- isActorOutOfRoom()
- hasRequiredRoomEvidence()
- findDefaultTopic()
- applyAll()