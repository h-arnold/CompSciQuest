---
type: "query"
date: "2026-12-10T11:46:05.474360+00:00"
question: "Which nodes carry the quest schema kind, stray-key walk, scaffold registration and generation ignore?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["KINDS,cardShape,COLLECTION_KEYS,strayFindings,FILES,RULES,SCAFFOLD_KINDS,bodyFor,scaffoldArea,buildCatalogues,EMITTED_EXTRA_COLLECTION_KEYS,TARGET_OF"]
---

# Q: Which nodes carry the quest schema kind, stray-key walk, scaffold registration and generation ignore?

## Answer

KINDS and cardShape in tools/content/schema/shapes.ts, COLLECTION_KEYS and strayFindings in tools/content/schema/findings.ts, FILES/RULES/SCAFFOLD_KINDS/bodyFor/scaffoldArea in tools/content/scaffold.ts, and buildCatalogues with EMITTED_EXTRA_COLLECTION_KEYS/TARGET_OF in tools/content/generate.ts are the canonical owners; quest registration is absent from all of them today.

## Outcome

- Signal: useful

## Source Nodes

- KINDS,cardShape,COLLECTION_KEYS,strayFindings,FILES,RULES,SCAFFOLD_KINDS,bodyFor,scaffoldArea,buildCatalogues,EMITTED_EXTRA_COLLECTION_KEYS,TARGET_OF