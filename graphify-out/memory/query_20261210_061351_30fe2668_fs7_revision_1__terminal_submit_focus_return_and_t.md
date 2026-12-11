---
type: "query"
date: "2026-12-10T06:13:51.450403+00:00"
question: "FS7 revision 1: Terminal submit focus return and terminal-enter disabled style owner"
contributor: "graphify"
outcome: "useful"
source_nodes: ["Terminal", "submit"]
---

# Q: FS7 revision 1: Terminal submit focus return and terminal-enter disabled style owner

## Answer

Terminal.submit() in src/ui/Terminal.ts is sole owner; focus after onCommand; .terminal-enter:disabled in src/ui/style.css uses existing vars only. No duplicate owner.

## Outcome

- Signal: useful

## Source Nodes

- Terminal
- submit