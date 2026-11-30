---
type: "query"
date: "2026-11-30T14:40:33.789497+00:00"
question: "Which CSS rule owns title overlay button colours and focus ring contrast in both themes?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["GameWindow", "TitleScreen", "TabBar"]
---

# Q: Which CSS rule owns title overlay button colours and focus ring contrast in both themes?

## Answer

The shared button rule in style.css now includes .title-overlay button, so overlay actions use var(--panel-bg), var(--border) and inherited foreground. The overlay also has 1rem padding with border box sizing. Verified dark white text on #0d1480 and cyan focus ring on the themed surface.

## Outcome

- Signal: useful

## Source Nodes

- GameWindow
- TitleScreen
- TabBar