---
type: "query"
date: "2026-12-07T07:14:57.218791+00:00"
question: "How is the modal title overlay made inert and dismissed?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["TitleScreen", "GameWindow", ".dismissOverlayAfterFirstBatch()", "ThemeToggle", "TabBar"]
---

# Q: How is the modal title overlay made inert and dismissed?

## Answer

TitleScreen sets role=dialog, aria-modal=true and aria-labelledby to the h1 id. GameWindow keeps its chrome siblings (titlebar, tab bar, help panel, workspace, footer) in a list, sets element.inert=true at boot, and clears it in dismissOverlayAfterFirstBatch() when the first published batch removes the overlay and reveals the workspace.

## Outcome

- Signal: useful

## Source Nodes

- TitleScreen
- GameWindow
- .dismissOverlayAfterFirstBatch()
- ThemeToggle
- TabBar