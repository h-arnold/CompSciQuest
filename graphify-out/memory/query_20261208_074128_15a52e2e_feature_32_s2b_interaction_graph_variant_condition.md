---
type: "query"
date: "2026-12-08T07:41:28.721992+00:00"
question: "feature-32 S2b interaction graph variant condition registration canonical seams"
contributor: "graphify"
outcome: "useful"
source_nodes: ["linksForCondition() visitCondition() registerConditionFlags() emitFlagNodes() FIELD_PRIORITY textVariantsOf() variantsOf() emitInteractionGraph()"]
---

# Q: feature-32 S2b interaction graph variant condition registration canonical seams

## Answer

Canonical current owners: emitInteractionGraph tools/content/graph.ts L41 two-phase build (collect flags before emitFlagNodes, edges after); visitCondition/registerConditionFlags/linksForCondition tools/content/graph/edges.ts L45/L83/L241; FIELD_PRIORITY tools/content/graph/types.ts L80 currently ranks 0-9 without variant fields; textVariantsOf src/content/VariantTextValidation.ts L93 is the variant enumerator S2b reuses. linksForCondition lacks in-area/npc-knows/in-node/counter-at-least cases today.

## Outcome

- Signal: useful

## Source Nodes

- linksForCondition() visitCondition() registerConditionFlags() emitFlagNodes() FIELD_PRIORITY textVariantsOf() variantsOf() emitInteractionGraph()