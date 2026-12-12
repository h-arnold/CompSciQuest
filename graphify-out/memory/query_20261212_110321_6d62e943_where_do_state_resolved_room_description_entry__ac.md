---
type: "code"
date: "2026-12-12T11:03:21.381225+00:00"
question: "Where do state-resolved room description entry, action and step change blocks belong in the quest renderer?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["roomProseAttribution()", "conditionTruth()", "resolveRoomDescription()", "roomDescriptionLines()", "atomsAfter()", "stepFactSources()", "roomLines()", "expandedStepLines()"]
---

# Q: Where do state-resolved room description entry, action and step change blocks belong in the quest renderer?

## Answer

roomProse.ts owns the closed-world resolver (conditionTruth, resolveRoomDescription), roomDescriptionLines and the per-step RoomProseAttribution; roomLines prints the entry and the credited-row blocks before the exits, topicBodyLines prints the topic block after its gating line, and expandedStepLines prints the step block after Exit state. producers.ts now exposes per-source stepFactSources and facts.ts exposes atomsAfter and firstEntry.

## Outcome

- Signal: useful

## Source Nodes

- roomProseAttribution()
- conditionTruth()
- resolveRoomDescription()
- roomDescriptionLines()
- atomsAfter()
- stepFactSources()
- roomLines()
- expandedStepLines()