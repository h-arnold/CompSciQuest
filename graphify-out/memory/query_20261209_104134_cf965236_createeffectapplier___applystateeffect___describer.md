---
type: "query"
date: "2026-12-09T10:41:34.331398+00:00"
question: "createEffectApplier() applyStateEffect() describeRoom() buildRoomSummary() roomEntryLines() respondToTopic() applyTopicEffects() resolveEntityMarkers() textVariantsOf() ConditionEvaluator formatEvent() roomDescriptions()"
contributor: "graphify"
outcome: "useful"
source_nodes: ["createEffectApplier()", "applyStateEffect()", "describeRoom()", "roomEntryLines()", "respondToTopic()", "formatEvent()"]
---

# Q: createEffectApplier() applyStateEffect() describeRoom() buildRoomSummary() roomEntryLines() respondToTopic() applyTopicEffects() resolveEntityMarkers() textVariantsOf() ConditionEvaluator formatEvent() roomDescriptions()

## Answer

Canonical owners: createEffectApplier() at src/core/effects/EffectApplier.ts L553 with set-flag at applyStateEffect() L159; look room text at describeRoom()/lookHandler() src/core/commands/verbs/worldHandlers.ts L13/L52 via roomEntryLines() src/core/RoomText.ts L20 and buildRoomSummary() src/core/locations/index.ts L115; ordering seam respondToTopic() src/core/npcs/conversation-flow/TopicResponse.ts L290-320; renderer src/ui/formatEvent.ts L51. No duplicate canonical node claims; createEffectApplierFor() and loadConditionEvaluatorFactory() are test fixtures only.

## Outcome

- Signal: useful

## Source Nodes

- createEffectApplier()
- applyStateEffect()
- describeRoom()
- roomEntryLines()
- respondToTopic()
- formatEvent()