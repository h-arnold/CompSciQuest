---
type: "query"
date: "2026-12-01T09:00:31.795676+00:00"
question: "Which canonical owners resolve typed hint targets, room ladder selection by stuck counter, and plate frame slot aliases for W7PM-09 and W7PM-10?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["HintSystem", "sequenceForRoom()", "resolveContext()", "resolveGameCommand()", "hintTargetId()", "idAsTyped()", "putInteraction()"]
---

# Q: Which canonical owners resolve typed hint targets, room ladder selection by stuck counter, and plate frame slot aliases for W7PM-09 and W7PM-10?

## Answer

Reused HintSystem sequenceForRoom() at src/core/hints/HintSystem.ts::L75 for largest turns-since counter with bundle declaration order ties; resolveContext() at ::L102 keeps explicit target, quiz, room order. Reused resolveGameCommand() at src/application/commandResolution.ts::L458 with new private hintTargetId() at ::L44 and idAsTyped() at ::L37 to recognise puzzle and hint sequence IDs after tokenisation. Reused the SCENERY scenery-plate-frame aliases at src/core/commands/InteractionRules.ts::L151 and putInteraction() at ::L562 for the rectangular slot phrasings. No second canonical node for ladder selection or plate seating.

## Outcome

- Signal: useful

## Source Nodes

- HintSystem
- sequenceForRoom()
- resolveContext()
- resolveGameCommand()
- hintTargetId()
- idAsTyped()
- putInteraction()