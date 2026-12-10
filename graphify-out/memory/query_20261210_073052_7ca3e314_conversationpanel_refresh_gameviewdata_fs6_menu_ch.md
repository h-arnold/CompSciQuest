---
type: "query"
date: "2026-12-10T07:30:52.784381+00:00"
question: "ConversationPanel refresh GameViewData FS6 menu chrome hint"
contributor: "graphify"
outcome: "useful"
source_nodes: ["ConversationPanel", "GameViewData"]
---

# Q: ConversationPanel refresh GameViewData FS6 menu chrome hint

## Answer

ConversationPanel.refresh in src/ui/ConversationPanel.ts L19 is sole owner; appends hint p after ol only when options present via existing early return; no duplicate hint owner in src

## Outcome

- Signal: useful

## Source Nodes

- ConversationPanel
- GameViewData