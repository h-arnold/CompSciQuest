---
type: "query"
date: "2026-12-05T07:40:45.655554+00:00"
question: "Which canonical nodes own player-facing punctuation literals and how should the W7C-25 scanner detect them?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["formatEvent(),renderTopic(),commandLine(),repeatedUseReply(),unlockHandler(),takeHandler(),PlayerFacingPunctuation.test.ts"]
---

# Q: Which canonical nodes own player-facing punctuation literals and how should the W7C-25 scanner detect them?

## Answer

The TypeScript AST literal-node scan catches escaped banned characters and skips regex literals; canonical copy owners are formatEvent, renderTopic/renderArea, commandLine/detailSuffix, repeatedUseReply, unlockHandler and takeHandler.

## Outcome

- Signal: useful

## Source Nodes

- formatEvent(),renderTopic(),commandLine(),repeatedUseReply(),unlockHandler(),takeHandler(),PlayerFacingPunctuation.test.ts