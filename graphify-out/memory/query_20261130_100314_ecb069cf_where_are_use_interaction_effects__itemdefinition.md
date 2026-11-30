---
type: "query"
date: "2026-11-30T10:03:14.818893+00:00"
question: "Where are use interaction effects, ItemDefinition and useHandler owned?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["authoredUseEffects(),useInteraction(),useHandler(),ItemDefinition,EffectApplier,AUTHORED_USES,USE_INTERACTIONS,flagEffects()"]
---

# Q: Where are use interaction effects, ItemDefinition and useHandler owned?

## Answer

authoredUseEffects()/useInteraction()/AUTHORED_USES/USE_INTERACTIONS/flagEffects() in src/core/commands/InteractionRules.ts; useHandler() in src/core/commands/verbs/index.ts L282; ItemDefinition in src/content/ItemDefinition.ts L2; EffectApplier set-flag writer in src/core/effects/EffectApplier.ts

## Outcome

- Signal: useful

## Source Nodes

- authoredUseEffects(),useInteraction(),useHandler(),ItemDefinition,EffectApplier,AUTHORED_USES,USE_INTERACTIONS,flagEffects()