---
type: "query"
date: "2026-12-06T10:32:18.949674+00:00"
question: "Does any code bypass the AUTHORING_KEYS hub when naming authoring-only keys?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["AUTHORING_KEYS"]
---

# Q: Does any code bypass the AUTHORING_KEYS hub when naming authoring-only keys?

## Answer

No. Distinctive members voiceSamples, stalledStep and counterProducers appear only in tools/content/schema.ts (the hub) and tests/content/AuthoringKeyPlacement.test.ts, which exercises the hub.

## Outcome

- Signal: useful

## Source Nodes

- AUTHORING_KEYS