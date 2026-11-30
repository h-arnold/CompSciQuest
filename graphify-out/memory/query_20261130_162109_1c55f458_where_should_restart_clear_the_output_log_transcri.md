---
type: "query"
date: "2026-11-30T16:21:09.801334+00:00"
question: "Where should restart clear the output-log transcript so both the typed alias and the Restart button cover it?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["GameWindow,OutputLog,.clear(),SaveActions,.restart()"]
---

# Q: Where should restart clear the output-log transcript so both the typed alias and the Restart button cover it?

## Answer

The shared SaveActions.restart in GameWindow.makeActions is the only seam both triggers use. OutputLog.clear() already exists; Game.restart() publishes the initial batch synchronously through the bus, so clearing immediately before the call leaves only the fresh batch.

## Outcome

- Signal: useful

## Source Nodes

- GameWindow,OutputLog,.clear(),SaveActions,.restart()