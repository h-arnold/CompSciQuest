---
type: "query"
date: "2026-12-08T07:46:00.343052+00:00"
question: "feature-32 S2b variant condition interaction graph registration"
contributor: "graphify"
outcome: "useful"
source_nodes: ["linksForCondition()", "visitCondition()", "registerConditionFlags()", "emitFlagNodes()", "emitInteractionGraph()", "FIELD_PRIORITY", "textVariantsOf()"]
---

# Q: feature-32 S2b variant condition interaction graph registration

## Answer

Reuse linksForCondition/visitCondition/registerConditionFlags hub in edges.ts; collectFlagsFromVariants (nodes.ts) before emitFlagNodes and emitVariantEdges (entities.ts) in edge phase, both via textVariantsOf; FIELD_PRIORITY ranks 10-14 in types.ts. No second walker. content:graph +145 hub-gain links on real cards, 0 removed.

## Outcome

- Signal: useful

## Source Nodes

- linksForCondition()
- visitCondition()
- registerConditionFlags()
- emitFlagNodes()
- emitInteractionGraph()
- FIELD_PRIORITY
- textVariantsOf()