---
type: "query"
date: "2026-12-07T07:53:25.378075+00:00"
question: "Which node owns the title overlay layout and the app window height?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["src_ui_style", "TitleScreen", "GameWindow"]
---

# Q: Which node owns the title overlay layout and the app window height?

## Answer

src_ui_style is the single stylesheet (src/main.ts L3 imports it); TitleScreen (src/ui/TitleScreen.ts L26) owns the overlay DOM, GameWindow (src/ui/GameWindow.ts L39) mounts .window, and no inline style writer or second stylesheet exists. The fix belongs in src/ui/style.css only.

## Outcome

- Signal: useful

## Source Nodes

- src_ui_style
- TitleScreen
- GameWindow