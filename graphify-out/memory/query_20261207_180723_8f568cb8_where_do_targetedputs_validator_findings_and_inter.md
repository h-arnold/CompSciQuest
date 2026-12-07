---
type: "query"
date: "2026-12-07T18:07:23.051271+00:00"
question: "Where do targetedPuts validator findings and interaction graph producers live?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["targetedPutShape,bundleOf,validateContent,emitItemEdges,linksForEffect,registerFlag,collectFlagsFromItems,FIELD_PRIORITY"]
---

# Q: Where do targetedPuts validator findings and interaction graph producers live?

## Answer

Validator: planned targetedPutFindings in tools/content/gates/common.ts, called from tools/content/validate.ts::validateCards (L54) alongside targetedUseFindings; schema owner targetedPutShape at tools/content/schema.ts L43 and bundleOf at adapt.ts L90 keep raw rows. Graph: tools/content/graph/entities.ts::emitItemEdges (L66) with edges.ts::linksForEffect (L136) and registerFlag (L64), nodes.ts::collectFlagsFromItems (L66), and types.ts::FIELD_PRIORITY (L80).

## Outcome

- Signal: useful

## Source Nodes

- targetedPutShape,bundleOf,validateContent,emitItemEdges,linksForEffect,registerFlag,collectFlagsFromItems,FIELD_PRIORITY