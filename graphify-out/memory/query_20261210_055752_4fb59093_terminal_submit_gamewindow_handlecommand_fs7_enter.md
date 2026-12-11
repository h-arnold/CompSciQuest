---
type: "query"
date: "2026-12-10T05:57:52.567041+00:00"
question: "Terminal submit GameWindow handleCommand FS7 enter button seam"
contributor: "graphify"
outcome: "useful"
source_nodes: ["Terminal", "src/ui/Terminal.ts"]
---

# Q: Terminal submit GameWindow handleCommand FS7 enter button seam

## Answer

Canonical FS7 seam is src/ui/Terminal.ts Terminal (L6) with handleKey Enter branch L25 moving into proposed public submit(); GameWindow.handleCommand at src/ui/GameWindow.ts L261 is downstream via onCommand. New tests/ui/Terminal.test.ts pins button/submit seam at direct Terminal construction.

## Outcome

- Signal: useful

## Source Nodes

- Terminal
- src/ui/Terminal.ts