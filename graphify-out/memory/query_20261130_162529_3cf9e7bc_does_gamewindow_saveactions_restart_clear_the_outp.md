---
type: "query"
date: "2026-11-30T16:25:29.487547+00:00"
question: "Does GameWindow SaveActions restart clear the output log for both typed restart and the Restart button?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["GameWindow, SaveActions, .restart(), OutputLog, .clear(), .handleCommand(), .makeActions(), .renderBatch()"]
---

# Q: Does GameWindow SaveActions restart clear the output log for both typed restart and the Restart button?

## Answer

Yes. makeActions().restart calls outputLog.clear() before game.restart(); handleCommand routes typed restart to the same action and SaveControls' button calls it too. Browser check confirmed only the fresh Arrival Bay batch remains, no restart echo, no game-over banner, Lives 3 Score 0.

## Outcome

- Signal: useful

## Source Nodes

- GameWindow, SaveActions, .restart(), OutputLog, .clear(), .handleCommand(), .makeActions(), .renderBatch()