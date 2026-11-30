---
type: "query"
date: "2026-11-30T14:21:45.167592+00:00"
question: "Which node owns the visual order of the Help, Game and Saves tabs while Game remains the default?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["GameWindow", "TabBar", ".constructor()", ".select()"]
---

# Q: Which node owns the visual order of the Help, Game and Saves tabs while Game remains the default?

## Answer

GameWindow's TabBar construction in GameWindow..constructor() supplies the tab specs in DOM order. The specs are now Game, Help, Saves with 'tab-game' still passed as the default id. TabBar owns behaviour only and was unchanged.

## Outcome

- Signal: useful

## Source Nodes

- GameWindow
- TabBar
- .constructor()
- .select()