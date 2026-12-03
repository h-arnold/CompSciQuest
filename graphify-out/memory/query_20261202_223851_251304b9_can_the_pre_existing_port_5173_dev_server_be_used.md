---
type: "query"
date: "2026-12-02T22:38:51.594074+00:00"
question: "Can the pre-existing port 5173 dev server be used to verify a fix made in the current working tree?"
contributor: "graphify"
outcome: "corrected"
source_nodes: ["ConversationPanel", "GameWindow"]
---

# Q: Can the pre-existing port 5173 dev server be used to verify a fix made in the current working tree?

## Answer

No: it runs from /home/developer/.local/share/opencode/worktree/c327e3/sunny-canyon and serves stale modules. Start a separate dev server from the current working tree on another port (5174) and browse that origin.

## Outcome

- Signal: corrected

## Source Nodes

- ConversationPanel
- GameWindow