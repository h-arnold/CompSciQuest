---
type: "query"
date: "2026-12-04T16:54:23.531133+00:00"
question: "OutputLog scroll region deliberate tab stop"
contributor: "graphify"
outcome: "useful"
source_nodes: ["OutputLog"]
---

# Q: OutputLog scroll region deliberate tab stop

## Answer

OutputLog (src/ui/OutputLog.ts L11) owns the transcript element; tabIndex=0 added at L24 beside role/aria-live; only other tabIndex writer is TabBar.ts L93 (documented roving tabindex, different element)

## Outcome

- Signal: useful

## Source Nodes

- OutputLog