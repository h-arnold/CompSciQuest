---
type: "query"
date: "2026-12-10T21:31:34.109949+00:00"
question: "Which canonical nodes own the R3 Actions message summary, scenery target label and the duplicated lineWith test helper?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["effectSummary()", "putLine()", "putTargetLines()", "itemLabel()", "slotLabel()", "lineWith()", "QuestRenderActions.test.ts", "targetedPutShape", "targetedUseShape"]
---

# Q: Which canonical nodes own the R3 Actions message summary, scenery target label and the duplicated lineWith test helper?

## Answer

effectSummary() in tools/content/render/actions.ts owns the effect summary; putLine()/putTargetLines() own the put target label and must resolve through slotLabel() in artefacts/labels.ts for a scenery-declared row; lineWith() is canonical in tests/fixtures/questRenderR2Output.ts and the copy in QuestRenderActions.test.ts is a duplicate.

## Outcome

- Signal: useful

## Source Nodes

- effectSummary()
- putLine()
- putTargetLines()
- itemLabel()
- slotLabel()
- lineWith()
- QuestRenderActions.test.ts
- targetedPutShape
- targetedUseShape