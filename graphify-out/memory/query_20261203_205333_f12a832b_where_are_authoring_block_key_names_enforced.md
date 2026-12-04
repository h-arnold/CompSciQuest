---
type: "query"
date: "2026-12-03T20:53:33.606118+00:00"
question: "where are authoring-block key names enforced"
contributor: "graphify"
outcome: "useful"
source_nodes: ["AUTHORING_KEYS,strayFindings(),shapeFinding()"]
---

# Q: where are authoring-block key names enforced

## Answer

AUTHORING_KEYS allow-list in tools/content/schema.ts is the single enforcement point, consumed by strayFindings(); extended with characterNotes, duckBeats, ownership for the Phase 1 card relocations (AKP-06)

## Outcome

- Signal: useful

## Source Nodes

- AUTHORING_KEYS,strayFindings(),shapeFinding()