---
type: "query"
date: "2026-12-12T14:21:57.199073+00:00"
question: "Which canonical renderer nodes own the player-facing scene, speech, command and text contract?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["renderDocument()", "resolveRoomDescription()", "conditionTruth()", "topicAttribution()", "replyLeadIn()", "actionEntries()", "stepFactSources()", "actorOfState()", "wrapProse()", "wrapLabelledLeadIn()"]
---

# Q: Which canonical renderer nodes own the player-facing scene, speech, command and text contract?

## Answer

renderDocument() dispatches to playerFacing/document.ts::renderPlayerFacingDocument(); the scene path is playerFacing/scene.ts::sceneLines(), speech is playerFacing/speech.ts::speechLines(), commands are playerFacing/commands.ts::commandLines(), and text resolution is playerFacing/text.ts over roomProse.ts::resolveConditionedText(). Slices are owned by slices.ts::findStep()/findGroup()/unknownSlice().

## Outcome

- Signal: useful

## Source Nodes

- renderDocument()
- resolveRoomDescription()
- conditionTruth()
- topicAttribution()
- replyLeadIn()
- actionEntries()
- stepFactSources()
- actorOfState()
- wrapProse()
- wrapLabelledLeadIn()