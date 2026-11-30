---
type: "query"
date: "2026-11-30T13:59:35.502402+00:00"
question: "Which canonical nodes own the UI DOM layout, help copy, Markdown renderer and save/slot panels for the terminal-theme slice?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["GameWindow", "helpText()", "appendMarkdownBlock()", "SaveControls", "SlotsPanel", "ScorePanel", "TabBar", "HelpPanel", "ThemeToggle"]
---

# Q: Which canonical nodes own the UI DOM layout, help copy, Markdown renderer and save/slot panels for the terminal-theme slice?

## Answer

GameWindow is the single mount point; helpText() in CommandTable is the sole help copy; appendMarkdownBlock() is the allowlisted renderer; SaveControls, SlotsPanel and ScorePanel are the existing panel owners. New TabBar, HelpPanel and ThemeToggle own only tab chrome, help rendering seam and theme preference.

## Outcome

- Signal: useful

## Source Nodes

- GameWindow
- helpText()
- appendMarkdownBlock()
- SaveControls
- SlotsPanel
- ScorePanel
- TabBar
- HelpPanel
- ThemeToggle