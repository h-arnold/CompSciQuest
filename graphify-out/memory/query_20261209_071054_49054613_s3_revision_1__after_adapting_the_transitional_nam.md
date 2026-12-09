---
type: "query"
date: "2026-12-09T07:10:54.332470+00:00"
question: "S3 revision 1: after adapting the transitional name-only scenery identity, do the variant enumerator and graph entity emitters still have one owner for the scenery field list?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["textVariantsOf", "sceneryOf", "emitVariantEdges"]
---

# Q: S3 revision 1: after adapting the transitional name-only scenery identity, do the variant enumerator and graph entity emitters still have one owner for the scenery field list?

## Answer

Yes. textVariantsOf in src/content/VariantTextValidation.ts remains the only enumerator (VARIANT_TEXT_FIELDS owns the field list), the adapter now maps id ?? name so a validated transitional entry is never dropped, and the graph entities/nodes emitters still consume textVariantsOf with no second walk. God nodes are unchanged.

## Outcome

- Signal: useful

## Source Nodes

- textVariantsOf
- sceneryOf
- emitVariantEdges