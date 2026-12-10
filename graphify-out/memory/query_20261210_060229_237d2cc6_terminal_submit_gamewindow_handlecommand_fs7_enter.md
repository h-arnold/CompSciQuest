---
type: "query"
date: "2026-12-10T06:02:29.074032+00:00"
question: "Terminal submit GameWindow handleCommand FS7 enter button owner and seam"
contributor: "graphify"
outcome: "useful"
source_nodes: ["Terminal", "GameWindow", ".handleCommand", ".submit", ".syncEnterButton"]
---

# Q: Terminal submit GameWindow handleCommand FS7 enter button owner and seam

## Answer

Terminal at src/ui/Terminal.ts:L6 owns input/history/Enter button; GameWindow.handleCommand at src/ui/GameWindow.ts:L261 is the onCommand seam. Implemented Terminal.submit() (src/ui/Terminal.ts:L63) moving the former Enter branch verbatim, plus private syncEnterButton() (L37); GameWindow unchanged. Post-update query shows single Terminal .submit() node distinct from Game.submit() and e2e helper submit().

## Outcome

- Signal: useful

## Source Nodes

- Terminal
- GameWindow
- .handleCommand
- .submit
- .syncEnterButton