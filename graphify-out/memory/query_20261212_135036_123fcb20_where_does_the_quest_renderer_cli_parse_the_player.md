---
type: "query"
date: "2026-12-12T13:50:36.644657+00:00"
question: "Where does the quest renderer CLI parse the player-facing flag and dispatch the render?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["parseRenderArguments(),renderCommand(),renderDocument(),RENDER_USAGE,resolveOutPath()"]
---

# Q: Where does the quest renderer CLI parse the player-facing flag and dispatch the render?

## Answer

parseRenderArguments() in tools/content/render.ts L88 owns the flag grammar through applyFlag() L45 and RENDER_USAGE L17; renderCommand() in tools/content/cli.ts L151 owns io, --out, resolveOutPath() L54 and failure formatting; renderDocument() in tools/content/render/document.ts L552 owns the mode output. The player-facing scene path is UNMAPPED at HEAD. Cite these nodes first for PF-01..PF-04b, PF-18 and PF-26.

## Outcome

- Signal: useful

## Source Nodes

- parseRenderArguments(),renderCommand(),renderDocument(),RENDER_USAGE,resolveOutPath()