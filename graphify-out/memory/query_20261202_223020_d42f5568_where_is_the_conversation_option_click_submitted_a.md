---
type: "query"
date: "2026-12-02T22:30:20.097065+00:00"
question: "Where is the conversation option click submitted and how is the focus ring styled? ConversationPanel GameWindow handleCommand selectTopic menuLabel FocusRing"
contributor: "graphify"
outcome: "useful"
source_nodes: ["ConversationPanel", "GameWindow", ".handleCommand()", "selectTopic()", "menuLabel()"]
---

# Q: Where is the conversation option click submitted and how is the focus ring styled? ConversationPanel GameWindow handleCommand selectTopic menuLabel FocusRing

## Answer

ConversationPanel owns the ordered menu and renders each menuLabel label; its optional onSelect callback submits the option one-based index to GameWindow.handleCommand(String(index)), the same seam as a typed bare digit. selectTopic/selectionFromIndex live in src/core/npcs and are reached through the command seam, not the panel. The focus ring comes from the global button:focus-visible rule using --accent in src/ui/style.css. No second renderer of conversation-options exists.

## Outcome

- Signal: useful

## Source Nodes

- ConversationPanel
- GameWindow
- .handleCommand()
- selectTopic()
- menuLabel()