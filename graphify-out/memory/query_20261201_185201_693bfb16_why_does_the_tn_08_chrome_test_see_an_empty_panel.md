---
type: "query"
date: "2026-12-01T18:52:01.871315+00:00"
question: "Why does the TN-08 chrome test see an empty panel, and which canonical owner supplies the conversation view name?"
contributor: "graphify"
outcome: "useful"
source_nodes: [".getViewData(),ConversationPanel,.refresh(),createGame(),displayNameOf(),activeTopicsFor(),menuLabel()"]
---

# Q: Why does the TN-08 chrome test see an empty panel, and which canonical owner supplies the conversation view name?

## Answer

Game.getViewData() is the canonical source of conversation view data and reads the runtime conversation field via conversationOf(); ConversationPanel.refresh() only renders that view and is hidden with no session. The test fixture must open a runtime session before refresh. displayNameOf() owns the verbatim authored name and leading-article fallback; activeTopicsFor()/menuLabel() own the menu, so the P-02 refusal count follows the three standing topics.

## Outcome

- Signal: useful

## Source Nodes

- .getViewData(),ConversationPanel,.refresh(),createGame(),displayNameOf(),activeTopicsFor(),menuLabel()