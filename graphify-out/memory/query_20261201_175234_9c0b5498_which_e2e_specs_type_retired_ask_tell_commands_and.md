---
type: "query"
date: "2026-12-01T17:52:34.138519+00:00"
question: "Which e2e specs type retired ask/tell commands and where is reachRelayHall defined?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["reachRelayHall()", "AskTellMatch", "startConversation()", "endConversation()", "w7-full-win-trace.ts"]
---

# Q: Which e2e specs type retired ask/tell commands and where is reachRelayHall defined?

## Answer

reachRelayHall() lives in e2e/helpers.ts (L333); it typed 'ask engineer about switch to bit'. ask/tell handling is owned by AskTellMatch (src/core/npcs/TopicPhrase.ts L31) and start/endConversation (ConversationLifecycle.ts L9/L28). Old command specs and W7 trace specs were deleted; reachRelayHall re-pinned to talk-to engineer + bare 1.

## Outcome

- Signal: useful

## Source Nodes

- reachRelayHall()
- AskTellMatch
- startConversation()
- endConversation()
- w7-full-win-trace.ts