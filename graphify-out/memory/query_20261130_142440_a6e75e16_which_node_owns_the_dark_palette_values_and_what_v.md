---
type: "query"
date: "2026-11-30T14:24:40.210518+00:00"
question: "Which node owns the dark palette values and what values keep DOS styling and contrast after the background moves to #00004d?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["GameWindow", "TabBar", ".constructor()"]
---

# Q: Which node owns the dark palette values and what values keep DOS styling and contrast after the background moves to #00004d?

## Answer

style.css holds the theme custom properties. The dark palette is now bg #00004d, fg #ffffff, accent #4ff0ff, border #5b76c9, panel-bg #0d1480, code-bg #0f1894 and selection-bg #2358cf. Text and non-text contrast checks pass against the deeper navy.

## Outcome

- Signal: useful

## Source Nodes

- GameWindow
- TabBar
- .constructor()