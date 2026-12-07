---
type: "query"
date: "2026-12-06T14:15:49.997309+00:00"
question: "Room hint ranking: which ladder wins when a room-targeted ladder and a topic-only ladder are both active in one room?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["sequenceForRoom(),shouldReplace(),HintCandidate,sequenceForTarget()"]
---

# Q: Room hint ranking: which ladder wins when a room-targeted ladder and a topic-only ladder are both active in one room?

## Answer

sequenceForRoom() ranks availability first, then the room-target tier (targets includes the room ID) ahead of the topic-only fallback, then the stuck counter; the topic lookup stays as the final fallback.

## Outcome

- Signal: useful

## Source Nodes

- sequenceForRoom(),shouldReplace(),HintCandidate,sequenceForTarget()