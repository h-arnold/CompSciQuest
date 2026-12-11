---
type: "query"
date: "2026-12-10T15:51:58.330648+00:00"
question: "entryStateLines exitStateLines artefactLines conditionText variantLines buildFactsWalk annotationFacts DedupeRegistry VARIANT_TEXT_FIELDS"
contributor: "graphify"
outcome: "useful"
source_nodes: ["entryStateLines()", "exitStateLines()", "artefactLines()", "conditionText()", "variantLines()", "buildFactsWalk()", "annotationFacts()", "DedupeRegistry", "VARIANT_TEXT_FIELDS"]
---

# Q: entryStateLines exitStateLines artefactLines conditionText variantLines buildFactsWalk annotationFacts DedupeRegistry VARIANT_TEXT_FIELDS

## Answer

R2a renderer split by responsibility: conditions.ts humanises Condition/Effect/Trigger, variants.ts drives covered text from the exported VARIANT_TEXT_FIELDS registry, facts.ts owns precedence and producer snapshots, entryState.ts prints the entry block, artefacts/rooms-items.ts prints room/exit/scenery/item, markdown.ts owns the dedupe registry. Reuses doesEntail, variantsOf, REF_SLOTS and the index maps; no new hub or cross-layer edge.

## Outcome

- Signal: useful

## Source Nodes

- entryStateLines()
- exitStateLines()
- artefactLines()
- conditionText()
- variantLines()
- buildFactsWalk()
- annotationFacts()
- DedupeRegistry
- VARIANT_TEXT_FIELDS