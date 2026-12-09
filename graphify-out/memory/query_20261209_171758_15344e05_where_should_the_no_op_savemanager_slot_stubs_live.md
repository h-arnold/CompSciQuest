---
type: "query"
date: "2026-12-09T17:17:58.523532+00:00"
question: "Where should the no-op SaveManager slot stubs live so tests/fixtures has no import cycle?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["noOpSlotStubs,makeGameDependencies(),SaveManager,persistence.ts,slots.ts"]
---

# Q: Where should the no-op SaveManager slot stubs live so tests/fixtures has no import cycle?

## Answer

They are shared by persistence.ts (makeGameDependencies) and slots.ts, so define them once in persistence.ts beside the other injected fakes and re-export them from slots.ts. The fixture import graph becomes one-way slots.ts -> persistence.ts.

## Outcome

- Signal: useful

## Source Nodes

- noOpSlotStubs,makeGameDependencies(),SaveManager,persistence.ts,slots.ts