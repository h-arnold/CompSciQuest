---
type: "query"
date: "2026-11-30T13:59:35.636631+00:00"
question: "Where should the browser theme preference live without duplicating game save storage?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["ThemeToggle", "BrowserStorage", "startBrowserApp()"]
---

# Q: Where should the browser theme preference live without duplicating game save storage?

## Answer

ThemeToggle owns the separate compsciquest:theme:v1 localStorage key with guarded read/write and applies data-theme from the browser composition root only. No existing node owned this responsibility; BrowserStorage remains the game-save seam.

## Outcome

- Signal: useful

## Source Nodes

- ThemeToggle
- BrowserStorage
- startBrowserApp()