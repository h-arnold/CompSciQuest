---
type: "query"
date: "2026-12-10T07:28:38.402279+00:00"
question: "FS6 menu chrome hint paragraph canonical owner ConversationPanel GameViewData refresh"
contributor: "graphify"
outcome: "useful"
source_nodes: ["src_ui_conversationpanel_conversationpanel_refresh src_ui_conversationpanel_conversationpanel src_application_gameviewdata_gameviewdata tests_ui_markdownconversationpanel_test"]
---

# Q: FS6 menu chrome hint paragraph canonical owner ConversationPanel GameViewData refresh

## Answer

Canonical node ConversationPanel.refresh() at src/ui/ConversationPanel.ts L19 (class L6) consumes GameViewData.conversation (ConversationView L44); FS6-01/FS6-04 red tests in tests/ui/markdownConversationPanel.test.ts pin one-line hint after options, no aria-live/code; FS6-02/03/06 are negative guards

## Outcome

- Signal: useful

## Source Nodes

- src_ui_conversationpanel_conversationpanel_refresh src_ui_conversationpanel_conversationpanel src_application_gameviewdata_gameviewdata tests_ui_markdownconversationpanel_test