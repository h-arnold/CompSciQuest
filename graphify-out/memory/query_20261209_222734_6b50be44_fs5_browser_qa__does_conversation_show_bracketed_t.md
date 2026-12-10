---
type: "query"
date: "2026-12-09T22:27:34.660125+00:00"
question: "FS5 browser QA: does conversation show bracketed topic-suggested line above menu?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["src_ui_formatevent_formatevent", "src_ui_conversationpanel_conversationpanel", "src_application_gameviewdata_conversationview"]
---

# Q: FS5 browser QA: does conversation show bracketed topic-suggested line above menu?

## Answer

No. formatEvent() src/ui/formatEvent.ts L52 suppresses topic-suggested; ConversationPanel src/ui/ConversationPanel.ts L6 renders Talking with + OL menu from activeTopicsFor/menuLabel. Live DOM at Arrival: no standalone bracketed line before/after selecting topic 1; menu renumbers and stays functional.

## Outcome

- Signal: useful

## Source Nodes

- src_ui_formatevent_formatevent
- src_ui_conversationpanel_conversationpanel
- src_application_gameviewdata_conversationview