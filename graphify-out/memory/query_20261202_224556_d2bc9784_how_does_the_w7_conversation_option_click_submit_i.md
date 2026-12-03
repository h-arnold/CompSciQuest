---
type: "query"
date: "2026-12-02T22:45:56.919729+00:00"
question: "How does the W7 conversation option click submit its index and which nodes own the DOM and transcript contract?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["ConversationPanel,.refresh(),GameViewData,ConversationView,selectTopic(),formatEvent(),transcript()"]
---

# Q: How does the W7 conversation option click submit its index and which nodes own the DOM and transcript contract?

## Answer

ConversationPanel renders each option as a button inside ol.conversation-options and calls onSelect(index); GameWindow maps onSelect to handleCommand(String(index)), the same bare-number seam as typing 3. ConversationView/GameViewData own the view fields; formatEvent renders the transcript.

## Outcome

- Signal: useful

## Source Nodes

- ConversationPanel,.refresh(),GameViewData,ConversationView,selectTopic(),formatEvent(),transcript()