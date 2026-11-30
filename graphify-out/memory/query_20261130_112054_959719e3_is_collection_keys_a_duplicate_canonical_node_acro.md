---
type: "query"
date: "2026-11-30T11:20:54.152329+00:00"
question: "Is COLLECTION_KEYS a duplicate canonical node across tools/content/schema.ts and tools/content/generate.ts, and is there a bypass of the AUTHORING_KEYS stray-key hub?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["COLLECTION_KEYS", "AUTHORING_KEYS", "strayFindings()"]
---

# Q: Is COLLECTION_KEYS a duplicate canonical node across tools/content/schema.ts and tools/content/generate.ts, and is there a bypass of the AUTHORING_KEYS stray-key hub?

## Answer

Two COLLECTION_KEYS nodes confirmed by graphify explain as ambiguous: tools_content_schema_collection_keys (schema.ts:L130, validation legal collection names) and tools_content_generate_collection_keys (generate.ts:L122, YAML collections copied after authoring strip). Distinct responsibilities, so a duplication lead to report rather than a second implementation to add; generate.ts carries another agent's in-flight work and is out of scope. Bypass scan found only schema.ts uses AUTHORING_KEYS and the 'must live inside an authoring block' literal; no parallel implementation exists.

## Outcome

- Signal: useful

## Source Nodes

- COLLECTION_KEYS
- AUTHORING_KEYS
- strayFindings()