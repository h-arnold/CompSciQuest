---
type: "query"
date: "2026-12-09T22:21:27.366456+00:00"
question: "formatEvent topic-suggested ConversationPanel getViewData"
contributor: "graphify"
outcome: "useful"
source_nodes: ["formatEvent", "ConversationPanel", "getViewData", "topic-suggested"]
---

# Q: formatEvent topic-suggested ConversationPanel getViewData

## Answer

formatEvent() at src/ui/formatEvent.ts L52 is sole render owner, called from GameWindow.renderBatch L313/L315; topic-suggested now returns [] at render time, emission in TopicResponse and Game bookkeeping at Game.ts L240 unchanged. No duplicate formatEvent owner, no new hub.

## Outcome

- Signal: useful

## Source Nodes

- formatEvent
- ConversationPanel
- getViewData
- topic-suggested