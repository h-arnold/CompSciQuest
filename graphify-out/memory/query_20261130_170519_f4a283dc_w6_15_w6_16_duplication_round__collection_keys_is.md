---
type: "query"
date: "2026-11-30T17:05:19.353070+00:00"
question: "W6-15/W6-16 duplication round: COLLECTION_KEYS is a canonical label defined twice (tools/content/schema.ts L146 13 members used by strayFindings; tools/content/generate.ts L122 8 members used in collectCard). Minimal no-behaviour-change resolution?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["COLLECTION_KEYS", "EMITTED_EXTRA_COLLECTION_KEYS", "strayFindings", "generateContent", "collectCard", "stripAuthoring", "AUTHORING_KEYS", "content/schema.ts", "generate.ts", "adapt.ts"]
---

# Q: W6-15/W6-16 duplication round: COLLECTION_KEYS is a canonical label defined twice (tools/content/schema.ts L146 13 members used by strayFindings; tools/content/generate.ts L122 8 members used in collectCard). Minimal no-behaviour-change resolution?

## Answer

Rename only generate.ts module-local const to EMITTED_EXTRA_COLLECTION_KEYS, keeping its exact 8-member list, order and single use in collectCard; leave schema.ts COLLECTION_KEYS untouched. COLLECTION_KEYS then has one definition (schema.ts L146). Verified: npm test 156 files/1014 tests green; content:validate exit 0; content:generate exit 0 no drift on src/content/authored; typecheck; lint; prettier check tools/content. graphify update: one node id rename tools_content_generate_collection_keys to tools_content_generate_emitted_extra_collection_keys, one contains edge replaced, no new hubs/cross-layer edges/cycles; no COLLECTION_KEYS reimplementation bypass found.

## Outcome

- Signal: useful

## Source Nodes

- COLLECTION_KEYS
- EMITTED_EXTRA_COLLECTION_KEYS
- strayFindings
- generateContent
- collectCard
- stripAuthoring
- AUTHORING_KEYS
- content/schema.ts
- generate.ts
- adapt.ts