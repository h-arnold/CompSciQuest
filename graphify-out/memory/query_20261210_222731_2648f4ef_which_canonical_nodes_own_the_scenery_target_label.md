---
type: "query"
date: "2026-12-10T22:27:31.030051+00:00"
question: "Which canonical nodes own the scenery target label for targetedUses rows in the quest render artefact and Actions printers?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["targetedUseLines()", "useLine()", "itemLabel()", "slotLabel()", "targetedUseShape", "questRenderR3Cards.ts", "QuestRenderArtefacts.test.ts", "QuestRenderActions.test.ts"]
---

# Q: Which canonical nodes own the scenery target label for targetedUses rows in the quest render artefact and Actions printers?

## Answer

targetedUseLines() and useLine() both label targetId with itemLabel(), which reads only index.items, so a scenery target prints its bare ID. The canonical slot-aware resolver is slotLabel() in artefacts/labels.ts, and referenceMap()/kindOf() in index.ts locate the owning slot. The R3 fixtures questRenderR3Cards.ts, questRenderR3Quests.ts and the two test files are the affected consumers.

## Outcome

- Signal: useful

## Source Nodes

- targetedUseLines()
- useLine()
- itemLabel()
- slotLabel()
- targetedUseShape
- questRenderR3Cards.ts
- QuestRenderArtefacts.test.ts
- QuestRenderActions.test.ts