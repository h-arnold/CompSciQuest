---
type: "query"
date: "2026-12-01T19:14:14.155798+00:00"
question: "Conversation session refactor browser QA: where do session lifecycle, menu enumeration, view data and event formatting live?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["ConversationSession,ConversationPanel,ConversationView,startConversation(),endConversation(),activeTopicsFor(),menuLabel(),formatEvent(),GameEvent,TitleScreen,SaveControls,GameViewData"]
---

# Q: Conversation session refactor browser QA: where do session lifecycle, menu enumeration, view data and event formatting live?

## Answer

Session lifecycle in src/core/npcs/conversation-flow/ConversationLifecycle.ts L14/L31; menu enumeration in src/core/npcs/TopicMenu.ts L42; ConversationView/GameViewData in src/application/GameViewData.ts L44/L60; ConversationSession in src/core/GameState.ts L41; ConversationPanel src/ui/ConversationPanel.ts L6 and .refresh L17; SaveControls src/ui/SaveControls.ts L17; TitleScreen src/ui/TitleScreen.ts L18; GameEvent src/core/events/GameEvent.ts L11; formatEvent src/ui/formatEvent.ts L12.

## Outcome

- Signal: useful

## Source Nodes

- ConversationSession,ConversationPanel,ConversationView,startConversation(),endConversation(),activeTopicsFor(),menuLabel(),formatEvent(),GameEvent,TitleScreen,SaveControls,GameViewData