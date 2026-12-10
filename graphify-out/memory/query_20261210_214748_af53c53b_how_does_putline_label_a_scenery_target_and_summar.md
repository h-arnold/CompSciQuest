---
type: "query"
date: "2026-12-10T21:47:48.189147+00:00"
question: "How does putLine label a scenery target and summarise a message effect in the Actions block?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["putLine()", "putTargetLines()", "effectSummary()", "slotLabel()", "effectText()"]
---

# Q: How does putLine label a scenery target and summarise a message effect in the Actions block?

## Answer

actions.ts is the sole Actions derivation. putTargetLines/putNamedLines now carry the declaring slot on DeclaredRow, so putLine resolves an item target through itemLabel and a scenery target through slotLabel('scenery', ...) from artefacts/labels.ts. effectSummary keeps the shared effectText for every effect except message, which compacts to the presence marker 'message' in Actions only; conditions.ts effectText keeps the full-text form for artefact printers.

## Outcome

- Signal: useful

## Source Nodes

- putLine()
- putTargetLines()
- effectSummary()
- slotLabel()
- effectText()