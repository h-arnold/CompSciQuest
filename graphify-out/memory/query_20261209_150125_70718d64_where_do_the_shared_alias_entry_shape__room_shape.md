---
type: "query"
date: "2026-12-09T15:01:25.923892+00:00"
question: "Where do the shared alias entry shape, room-shape retired-key findings, FIELD_PRIORITY and the variant flag/edge collectors live?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["roomShape", "itemShape", "actorShape", "aliasEntryShape", "blockedTextFindings", "FIELD_PRIORITY", "collectFlagsFromVariants", "emitVariantEdges", "linksForCondition", "textVariantsOf"]
---

# Q: Where do the shared alias entry shape, room-shape retired-key findings, FIELD_PRIORITY and the variant flag/edge collectors live?

## Answer

Canonical owners: tools/content/schema.ts roomShape/itemShape/actorShape/aliasEntryShape/blockedTextFindings/parseCardSet; tools/content/graph/types.ts FIELD_PRIORITY; graph/nodes.ts collectFlagsFromVariants; graph/entities.ts emitVariantEdges; graph/edges.ts linksForCondition/registerConditionFlags; src/content/VariantTextValidation.ts textVariantsOf.

## Outcome

- Signal: useful

## Source Nodes

- roomShape
- itemShape
- actorShape
- aliasEntryShape
- blockedTextFindings
- FIELD_PRIORITY
- collectFlagsFromVariants
- emitVariantEdges
- linksForCondition
- textVariantsOf