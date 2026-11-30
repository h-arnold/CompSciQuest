---
type: "query"
date: "2026-11-30T14:35:49.752131+00:00"
question: "Which canonical nodes own the terminal theme tab strip, help renderer, theme preference and save button seam for terminal-theme browser QA?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["GameWindow", "TabBar", "HelpPanel", "ThemeToggle", "SaveControls", "helpText", "appendMarkdownBlock"]
---

# Q: Which canonical nodes own the terminal theme tab strip, help renderer, theme preference and save button seam for terminal-theme browser QA?

## Answer

GameWindow owns the shell, TabBar owns ARIA and roving focus, HelpPanel renders helpText through appendMarkdownBlock, ThemeToggle owns the separate preference key, and SaveControls owns the five actions.

## Outcome

- Signal: useful

## Source Nodes

- GameWindow
- TabBar
- HelpPanel
- ThemeToggle
- SaveControls
- helpText
- appendMarkdownBlock