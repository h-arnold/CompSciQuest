---
type: "query"
date: "2026-12-07T18:38:29.893832+00:00"
question: "Where do targetedPuts validator findings and interaction graph producers live?"
contributor: "graphify"
outcome: "corrected"
source_nodes: ["targetedPutFindings", "collectPutFlags", "emitPutEdges", "FIELD_PRIORITY", "registerFlag"]
---

# Q: Where do targetedPuts validator findings and interaction graph producers live?

## Answer

Validator owner: targetedPutFindings in tools/content/gates/common.ts, called from validate.ts::validateCards. Graph owners: collectPutFlags in graph/nodes.ts from collectFlagsFromItems; emitPutEdges in graph/entities.ts from emitItemEdges; FIELD_PRIORITY in graph/types.ts. The TP-GRA-06 namedBy assertion conflicts with FIELD_PRIORITY requirements:0 and isActive:2 plus IG-30, not with these owners.

## Outcome

- Signal: corrected

## Source Nodes

- targetedPutFindings
- collectPutFlags
- emitPutEdges
- FIELD_PRIORITY
- registerFlag