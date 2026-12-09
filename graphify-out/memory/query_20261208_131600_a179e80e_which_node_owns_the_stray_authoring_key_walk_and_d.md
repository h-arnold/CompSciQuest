---
type: "query"
date: "2026-12-08T13:16:00.687611+00:00"
question: "Which node owns the stray authoring-key walk and does AUTHORING_KEYS enforce 'arc' after AKP-06?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["AUTHORING_KEYS", "strayFindings"]
---

# Q: Which node owns the stray authoring-key walk and does AUTHORING_KEYS enforce 'arc' after AKP-06?

## Answer

AUTHORING_KEYS at tools/content/schema.ts L108 is the sole authoring-only key set, consumed only by strayFindings() at L344; 'arc' was absent so definition.authoring.arc (N11) was not probed as a stray key. Adding 'arc' (one line) makes AKP-06 pass; no other owner exists and the walk needed no change.

## Outcome

- Signal: useful

## Source Nodes

- AUTHORING_KEYS
- strayFindings