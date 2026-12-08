---
type: "query"
date: "2026-12-08T07:33:07.735660+00:00"
question: "feature-32 S2a round2 hasNullRecordValue suppression predicate record-value nulls only bare array-element nulls schema finding"
contributor: "graphify"
outcome: "useful"
source_nodes: ["hasNullRecordValue", "schemaFindings", "nullFindings"]
---

# Q: feature-32 S2a round2 hasNullRecordValue suppression predicate record-value nulls only bare array-element nulls schema finding

## Answer

schemaFindings suppresses only when subtree has null in record-value position (hasNullRecordValue, cycle-guarded); bare array-element nulls keep schema finding so a reporter always remains; nullFindings unchanged.

## Outcome

- Signal: useful

## Source Nodes

- hasNullRecordValue
- schemaFindings
- nullFindings