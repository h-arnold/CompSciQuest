---
type: "query"
date: "2026-12-12T15:48:01.024033+00:00"
question: "Review revision finding 1, 2, 3 and 7: where do messageTexts, setStateEffects, stateIdsOf, topicChanges and stepFinalAtoms belong, and which printing-topic predicate gates setStateIds?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["messageTexts()", "setStateEffects()", "stateIdsOf()", "topicChanges()", "stepFinalAtoms()", "printingTopic()", "topicBlockLines()", "setStateIds()"]
---

# Q: Review revision finding 1, 2, 3 and 7: where do messageTexts, setStateEffects, stateIdsOf, topicChanges and stepFinalAtoms belong, and which printing-topic predicate gates setStateIds?

## Answer

messageTexts and setStateEffects moved to playerFacing/effects.ts; stateIdsOf derives from setStateEffects; topicChanges added to producers.ts and used by stepFactSources and the player-facing node-topic fallback; stepFinalAtoms exported from roomProse.ts and called by afterStep and finalAtoms; printingTopic in speech.ts gates both topicBlockLines and setStateIds.

## Outcome

- Signal: useful

## Source Nodes

- messageTexts()
- setStateEffects()
- stateIdsOf()
- topicChanges()
- stepFinalAtoms()
- printingTopic()
- topicBlockLines()
- setStateIds()