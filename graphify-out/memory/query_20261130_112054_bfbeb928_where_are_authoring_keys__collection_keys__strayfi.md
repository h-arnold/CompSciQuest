---
type: "query"
date: "2026-11-30T11:20:54.027832+00:00"
question: "Where are AUTHORING_KEYS, COLLECTION_KEYS, strayFindings(), shapeFinding() and parseCardSet() defined, and how does AKP-06 probe authoring-block keys?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["AUTHORING_KEYS", "COLLECTION_KEYS", "strayFindings()", "shapeFinding()", "parseCardSet()", "probeFindings()"]
---

# Q: Where are AUTHORING_KEYS, COLLECTION_KEYS, strayFindings(), shapeFinding() and parseCardSet() defined, and how does AKP-06 probe authoring-block keys?

## Answer

AUTHORING_KEYS at tools/content/schema.ts:L90; COLLECTION_KEYS at tools/content/schema.ts:L130; strayFindings() at tools/content/schema.ts:L299 (line shifted to L307 after other agents' edits); shapeFinding() at L146 (now L154); parseCardSet() at L333 (now L341). Tests probe via probeFindings() at tests/content/AuthoringKeyCoverage.test.ts:L318. AKP-06 derives key names from shipped YAML and requires exactly one shape finding per stray key. AUTHORING_KEYS.has(key) at schema.ts L314 is the sole membership check.

## Outcome

- Signal: useful

## Source Nodes

- AUTHORING_KEYS
- COLLECTION_KEYS
- strayFindings()
- shapeFinding()
- parseCardSet()
- probeFindings()