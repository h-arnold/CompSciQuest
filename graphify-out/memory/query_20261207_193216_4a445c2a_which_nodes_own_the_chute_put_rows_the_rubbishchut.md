---
type: "query"
date: "2026-12-07T19:32:16.720065+00:00"
question: "Which nodes own the chute put rows the RubbishChutePut tests read?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["chuteItem()", "chuteRows()", "wildcardChuteRow()", "cartridgeChuteRow()", "PUT_INTERACTIONS", "TargetedPut"]
---

# Q: Which nodes own the chute put rows the RubbishChutePut tests read?

## Answer

chuteItem() in tests/fixtures/rubbishChute.ts now mirrors the migrated card's targetedPuts rows; chuteRows(), wildcardChuteRow() and cartridgeChuteRow() in tests/turn/RubbishChutePut.test.ts read them, while PUT_INTERACTIONS stays the owner of the non-migrating shed-plate row (RC-PUT-10).

## Outcome

- Signal: useful

## Source Nodes

- chuteItem()
- chuteRows()
- wildcardChuteRow()
- cartridgeChuteRow()
- PUT_INTERACTIONS
- TargetedPut