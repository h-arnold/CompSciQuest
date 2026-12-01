---
type: "query"
date: "2026-12-01T08:53:33.524758+00:00"
question: "Which graph node is canonical for Weft Counter hint ladder selection and else plate put seating in the Pattern Mill retest?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["HintSystem", "explicitHint()", "resolveContext()", "sequenceForRoom()", "putHandler()", "putInteraction()"]
---

# Q: Which graph node is canonical for Weft Counter hint ladder selection and else plate put seating in the Pattern Mill retest?

## Answer

The canonical ladder selection node is HintSystem in src/core/hints/HintSystem.ts, with explicitHint() at L216, resolveContext() at L93 and sequenceForRoom() at L74. The canonical put seam is putInteraction() in src/core/commands/InteractionRules.ts at L560 reached through putHandler() in src/core/commands/verbs/index.ts at L242; scenery-plate-frame aliases live in InteractionRules.ts at L149. No duplicate canonical node was found.

## Outcome

- Signal: useful

## Source Nodes

- HintSystem
- explicitHint()
- resolveContext()
- sequenceForRoom()
- putHandler()
- putInteraction()