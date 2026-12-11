---
type: "query"
date: "2026-12-11T07:08:41.643179+00:00"
question: "zone1CardSet AcceptedContentHandoff expectedZone1Counts zone1 card file count removal quests collection AKP-06"
contributor: "graphify"
outcome: "useful"
source_nodes: ["zone1CardSet()", "AcceptedContentHandoff.test.ts"]
---

# Q: zone1CardSet AcceptedContentHandoff expectedZone1Counts zone1 card file count removal quests collection AKP-06

## Answer

Canonical node zone1CardSet() at tests/fixtures/zone1.ts:82 held exact 28-file list; duplicate W6H-CARDS-01 removed. Remaining AKP-06 failure is production COLLECTION_KEYS in tools/content/schema/findings.ts:86 lacking quests.

## Outcome

- Signal: useful

## Source Nodes

- zone1CardSet()
- AcceptedContentHandoff.test.ts