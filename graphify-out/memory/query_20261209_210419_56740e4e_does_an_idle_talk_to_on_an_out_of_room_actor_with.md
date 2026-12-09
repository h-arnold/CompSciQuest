---
type: "query"
date: "2026-12-09T21:04:19.638448+00:00"
question: "Does an idle talk-to on an out-of-room actor with an elsewhere-scoped default still have a blank-turn gap?"
contributor: "graphify"
outcome: "corrected"
source_nodes: ["handleIdleTopic(), speakAbsence, findDefaultTopic(), isActorOutOfRoom(), TopicResponse.ts"]
---

# Q: Does an idle talk-to on an out-of-room actor with an elsewhere-scoped default still have a blank-turn gap?

## Answer

No at HEAD: handleIdleTopic() falls back to speakAbsence(), which emits the canonical absence message when isActorOutOfRoom() is true. The silence was fixed by commit 20625a5; the pinned test is a green regression guard on HEAD and would be red on 20625a5^.

## Outcome

- Signal: corrected

## Source Nodes

- handleIdleTopic(), speakAbsence, findDefaultTopic(), isActorOutOfRoom(), TopicResponse.ts