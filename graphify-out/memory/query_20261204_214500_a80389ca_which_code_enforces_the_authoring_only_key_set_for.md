---
type: "query"
date: "2026-12-04T21:45:00.182921+00:00"
question: "Which code enforces the authoring-only key set for stray non-authoring keys?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["AUTHORING_KEYS,strayFindings"]
---

# Q: Which code enforces the authoring-only key set for stray non-authoring keys?

## Answer

AUTHORING_KEYS in tools/content/schema.ts is the single enforcement source, consumed by strayFindings at schema.ts:332; no parallel set exists.

## Outcome

- Signal: useful

## Source Nodes

- AUTHORING_KEYS,strayFindings