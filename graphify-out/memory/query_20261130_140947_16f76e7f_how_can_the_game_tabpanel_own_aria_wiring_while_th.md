---
type: "query"
date: "2026-11-30T14:09:47.273313+00:00"
question: "How can the Game tabpanel own ARIA wiring while the native main landmark and its five transcript children stay intact for the frozen layout tests?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["GameWindow", "TabBar", "ScorePanel", "SlotsPanel"]
---

# Q: How can the Game tabpanel own ARIA wiring while the native main landmark and its five transcript children stay intact for the frozen layout tests?

## Answer

GameWindow now wraps a plain div#game-panel around the real main element. TabBar assigns the tabpanel role and aria-labelledby to the wrapper; main keeps its native landmark and five children, and workspace.querySelector('main') still finds it. ScorePanel and #saves-panel remain the two direct aside children.

## Outcome

- Signal: useful

## Source Nodes

- GameWindow
- TabBar
- ScorePanel
- SlotsPanel