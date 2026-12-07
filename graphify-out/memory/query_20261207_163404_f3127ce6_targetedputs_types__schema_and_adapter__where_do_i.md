---
type: "query"
date: "2026-12-07T16:34:04.621345+00:00"
question: "targetedPuts types, schema and adapter: where do itemShape, targetedUseShape, bundleOf() and ItemDefinition live?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["itemShape", "targetedUseShape", "targetedUseEffectShape", "bundleOf", "ItemDefinition", "ContentBundle"]
---

# Q: targetedPuts types, schema and adapter: where do itemShape, targetedUseShape, bundleOf() and ItemDefinition live?

## Answer

itemShape/targetedUseShape in tools/content/schema.ts (L40/L34), bundleOf() in tools/content/adapt.ts (L90), ItemDefinition in src/content/ItemDefinition.ts (L4). Added targetedPutShape reusing targetedUseEffectShape, attached to itemShape, and a verbatim targetedPuts copy in bundleOf().

## Outcome

- Signal: useful

## Source Nodes

- itemShape
- targetedUseShape
- targetedUseEffectShape
- bundleOf
- ItemDefinition
- ContentBundle