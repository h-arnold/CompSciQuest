---
type: "query"
date: "2026-12-10T20:29:07.089046+00:00"
question: "Where does the R3 Actions block derive from targeted uses, puts and topics, and where does it print?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["targetedUseShape", "targetedPutShape", "isPutDestructive()", "topicPrompt()", "entryStateLines()", "exitStateLines()", "renderStep()", "expandedStepLines()", "plainHeading()", "AUTHORED_USES"]
---

# Q: Where does the R3 Actions block derive from targeted uses, puts and topics, and where does it print?

## Answer

Actions is planned in tools/content/render/actions.ts and absent today. targetedUseShape (shapes.ts L63) and targetedPutShape (shapes.ts L72) define the card rows; isPutDestructive() (gates/common.ts L333) classifies destructive put rows; topicPrompt() (artefacts/labels.ts L28) is the topic menu label. The block prints in document.ts renderStep()/expandedStepLines() (L177/L155) after entryStateLines() (entryState.ts L175) and before the per-kind headings, with exitStateLines() (facts.ts L503) last, at plainHeading() level (markdown.ts L28). AUTHORED_USES (interactionTables.ts L79) must never be consulted.

## Outcome

- Signal: useful

## Source Nodes

- targetedUseShape
- targetedPutShape
- isPutDestructive()
- topicPrompt()
- entryStateLines()
- exitStateLines()
- renderStep()
- expandedStepLines()
- plainHeading()
- AUTHORED_USES