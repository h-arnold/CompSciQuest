---
type: "query"
date: "2026-12-01T08:13:07.576861+00:00"
question: "Which E2E file and driver own the full authored win, and where is the suite declaration?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["w7-full-win.spec.ts", "w7-full-win-trace.ts", "playFullWin()", "FullWinRecord"]
---

# Q: Which E2E file and driver own the full authored win, and where is the suite declaration?

## Answer

e2e/w7-full-win.spec.ts owns the beat-level expectations and e2e/w7-full-win-trace.ts owns the command driver with playFullWin() and FullWinRecord; the suite declaration is in the spec file.

## Outcome

- Signal: useful

## Source Nodes

- w7-full-win.spec.ts
- w7-full-win-trace.ts
- playFullWin()
- FullWinRecord