---
type: "query"
date: "2026-11-30T14:45:11.374111+00:00"
question: "Where is the themed title overlay button rule and overlay padding defined for the terminal theme recheck?"
contributor: "graphify"
outcome: "corrected"
source_nodes: ["TitleScreen", "DEFAULT_TITLE_COPY", "GameWindow", "SaveControls", "7.1 DOM layout"]
---

# Q: Where is the themed title overlay button rule and overlay padding defined for the terminal theme recheck?

## Answer

Before querying I inspected src/ui/style.css directly with grep. The graph query afterwards confirmed TitleScreen, GameWindow, SaveControls and 7.1 DOM layout as the owning nodes, but the source inspection came too early. Use TitleScreen DEFAULT_TITLE_COPY GameWindow SaveControls 7.1 DOM layout as the expansion first.

## Outcome

- Signal: corrected

## Source Nodes

- TitleScreen
- DEFAULT_TITLE_COPY
- GameWindow
- SaveControls
- 7.1 DOM layout