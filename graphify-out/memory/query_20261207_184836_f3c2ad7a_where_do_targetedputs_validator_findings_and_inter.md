---
type: "query"
date: "2026-12-07T18:48:36.219445+00:00"
question: "Where do targetedPuts validator findings and interaction graph producers live?"
contributor: "graphify"
outcome: "corrected"
source_nodes: ["targetedPutFindings", "collectPutFlags", "emitPutEdges", "FIELD_PRIORITY", "registerFlag"]
---

# Q: Where do targetedPuts validator findings and interaction graph producers live?

## Answer

Validator owner: targetedPutFindings in tools/content/gates/common.ts, called from validate.ts::validateCards. Graph owners: collectPutFlags in graph/nodes.ts from collectFlagsFromItems; emitPutEdges in graph/entities.ts from emitItemEdges; FIELD_PRIORITY in graph/types.ts (targetedUses 7, targetedPuts 8, preconditions 9). TP-GRA-06 was a defective test reusing plate-aligned; after the test owner isolated its flags, all 37 targeted-puts-3 tests pass with no production change.

## Outcome

- Signal: corrected

## Source Nodes

- targetedPutFindings
- collectPutFlags
- emitPutEdges
- FIELD_PRIORITY
- registerFlag