---
type: "query"
date: "2026-11-28T19:09:51.731517+00:00"
question: "Which nodes own slot keys, slot summaries and the accessibility keyboard order constant for the slots e2e pass?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["slotKey(),SlotSummary,.slotSummaries(),SlotsPanel,CONTROL_ORDER,BrowserStorage"]
---

# Q: Which nodes own slot keys, slot summaries and the accessibility keyboard order constant for the slots e2e pass?

## Answer

slotKey() at src/application/SaveManager.ts:63 builds slot keys; SlotSummary at src/application/SaveManager.ts:43 and .slotSummaries() at :60 feed GameViewData.slots; SlotsPanel at src/ui/SlotsPanel.ts:8 renders rows; CONTROL_ORDER at e2e/w7-accessibility.spec.ts:9 had to be extended with the fifteen slot buttons after Restart. BrowserStorage at src/storage/BrowserStorage.ts:10 is the storage adapter.

## Outcome

- Signal: useful

## Source Nodes

- slotKey(),SlotSummary,.slotSummaries(),SlotsPanel,CONTROL_ORDER,BrowserStorage