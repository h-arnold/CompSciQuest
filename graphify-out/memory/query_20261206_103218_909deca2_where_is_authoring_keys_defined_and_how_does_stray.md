---
type: "query"
date: "2026-12-06T10:32:18.820648+00:00"
question: "Where is AUTHORING_KEYS defined and how does strayFindings use it?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["AUTHORING_KEYS", "strayFindings"]
---

# Q: Where is AUTHORING_KEYS defined and how does strayFindings use it?

## Answer

AUTHORING_KEYS is defined once at tools/content/schema.ts L92; strayFindings() at L326 is its sole consumer (key === 'authoring' || !AUTHORING_KEYS.has(key)). No duplicate owner.

## Outcome

- Signal: useful

## Source Nodes

- AUTHORING_KEYS
- strayFindings