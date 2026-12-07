---
type: "query"
date: "2026-12-06T14:18:46.029066+00:00"
question: "Room hint ranking: which ladder wins when a room-targeted and a topic-only active puzzle both compete?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["sequenceForRoom(),HintCandidate,shouldReplace(),sequenceForTarget(),HintSequence"]
---

# Q: Room hint ranking: which ladder wins when a room-targeted and a topic-only active puzzle both compete?

## Answer

HintCandidate ranks availability, then roomTargeted (sequence.targets.includes(roomId)), then turns-since counter; sequenceForRoom() keeps the direct room lookup and topic fallback after the loop.

## Outcome

- Signal: useful

## Source Nodes

- sequenceForRoom(),HintCandidate,shouldReplace(),sequenceForTarget(),HintSequence