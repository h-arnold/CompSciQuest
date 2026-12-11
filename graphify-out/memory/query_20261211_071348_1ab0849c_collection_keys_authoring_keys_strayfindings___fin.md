---
type: "query"
date: "2026-12-11T07:13:48.631075+00:00"
question: "COLLECTION_KEYS AUTHORING_KEYS strayFindings() findings.ts KINDS AuthoringKeyCoverage.test.ts"
contributor: "graphify"
outcome: "useful"
source_nodes: ["COLLECTION_KEYS", "AUTHORING_KEYS", "strayFindings()", "findings.ts", "KINDS", "AuthoringKeyCoverage.test.ts"]
---

# Q: COLLECTION_KEYS AUTHORING_KEYS strayFindings() findings.ts KINDS AuthoringKeyCoverage.test.ts

## Answer

COLLECTION_KEYS at tools/content/schema/findings.ts L86 is sole definition; adding quests there reaches quest entries in strayFindings() L350. Only room overlaps AUTHORING_KEYS on quest nodes; quests-renderer plan section 4 scopes exemption to kind: quest cards. AKP-06 passes with quests registered and room exempt only on quest-kind quests entries.

## Outcome

- Signal: useful

## Source Nodes

- COLLECTION_KEYS
- AUTHORING_KEYS
- strayFindings()
- findings.ts
- KINDS
- AuthoringKeyCoverage.test.ts