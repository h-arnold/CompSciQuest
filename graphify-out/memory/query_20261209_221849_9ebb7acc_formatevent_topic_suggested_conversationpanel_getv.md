---
type: "query"
date: "2026-12-09T22:18:49.879232+00:00"
question: "formatEvent topic-suggested ConversationPanel getViewData ConversationView activeTopicsFor FS5 suppression canonical owner"
contributor: "graphify"
outcome: "useful"
source_nodes: ["formatEvent()", "ConversationView", ".getViewData()", "ConversationPanel", "activeTopicsFor()"]
---

# Q: formatEvent topic-suggested ConversationPanel getViewData ConversationView activeTopicsFor FS5 suppression canonical owner

## Answer

formatEvent() at src/ui/formatEvent.ts L51 is canonical owner for FS5-01/FS5-05 render suppression; ConversationView at src/application/GameViewData.ts L44 and .getViewData() at src/application/Game.ts L54 own prompt bookkeeping (FS5-02); ConversationPanel.refresh() at src/ui/ConversationPanel.ts L19 and activeTopicsFor() at src/core/npcs/TopicMenu.ts L19 own menu derivation (FS5-03, already covered by C-06/P-02/MD-UI-08).

## Outcome

- Signal: useful

## Source Nodes

- formatEvent()
- ConversationView
- .getViewData()
- ConversationPanel
- activeTopicsFor()