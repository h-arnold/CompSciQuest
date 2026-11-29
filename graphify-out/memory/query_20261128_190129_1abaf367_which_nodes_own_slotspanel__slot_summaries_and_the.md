---
type: "query"
date: "2026-11-28T19:01:29.755095+00:00"
question: "Which nodes own SlotsPanel, slot summaries and the aside mount order for slots-ui QA?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["SlotsPanel,SlotSummary,GameViewData,GameWindow,SaveControls,.slotSummaries()"]
---

# Q: Which nodes own SlotsPanel, slot summaries and the aside mount order for slots-ui QA?

## Answer

SlotsPanel (src/ui/SlotsPanel.ts L8) renders rows from GameViewData.slots; SlotSummary/SlotBank/SlotStatus live in src/application/SaveManager.ts L40-L43; GameWindow.mountWorkspace appends score-panel, save-controls, slots-panel in that order. Storage reads come from SaveManager.slotSummaries() (SaveManager.ts L233), not from the panel.

## Outcome

- Signal: useful

## Source Nodes

- SlotsPanel,SlotSummary,GameViewData,GameWindow,SaveControls,.slotSummaries()