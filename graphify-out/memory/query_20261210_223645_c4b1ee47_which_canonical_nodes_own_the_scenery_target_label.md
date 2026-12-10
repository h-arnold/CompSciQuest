---
type: "query"
date: "2026-12-10T22:36:45.108854+00:00"
question: "which canonical nodes own the scenery target label for targetedUses rows in targetedUseLines and useLine"
contributor: "graphify"
outcome: "useful"
source_nodes: ["targetLabel()", "targetedUseLines()", "useLine()", "slotLabel()", "kindOf()"]
---

# Q: which canonical nodes own the scenery target label for targetedUses rows in targetedUseLines and useLine

## Answer

targetLabel() in tools/content/render/artefacts/labels.ts is the shared resolver; targetedUseLines() rooms-items.ts L131 and useLine() actions.ts L79 both call it. slotLabel() labels the scenery slot; kindOf() render/index.ts picks the slot.

## Outcome

- Signal: useful

## Source Nodes

- targetLabel()
- targetedUseLines()
- useLine()
- slotLabel()
- kindOf()