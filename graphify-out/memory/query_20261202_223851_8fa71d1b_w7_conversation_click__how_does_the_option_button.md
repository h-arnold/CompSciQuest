---
type: "query"
date: "2026-12-02T22:38:51.472390+00:00"
question: "W7 conversation click: how does the option button submit its index and where do the labels and replies come from?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["ConversationPanel", "GameWindow", ".handleCommand()", "ConversationView", "menuLabel()", "conversationTopics", "selectTopic()"]
---

# Q: W7 conversation click: how does the option button submit its index and where do the labels and replies come from?

## Answer

ConversationPanel renders a button per option and calls onSelect(option.index); GameWindow wires it to handleCommand(String(index)). Labels are menuLabel(stripped authored prompt) from GameViewData options; replies are authored responses. Verified live on a dev server from the current worktree on port 5174 because port 5173 serves a different worktree with pre-fix code.

## Outcome

- Signal: useful

## Source Nodes

- ConversationPanel
- GameWindow
- .handleCommand()
- ConversationView
- menuLabel()
- conversationTopics
- selectTopic()