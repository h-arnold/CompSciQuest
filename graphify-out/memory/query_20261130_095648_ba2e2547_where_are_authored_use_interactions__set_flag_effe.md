---
type: "query"
date: "2026-11-30T09:56:48.517046+00:00"
question: "Where are authored USE interactions, set-flag effects, content validation and the ItemDefinition seam implemented?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["authoredUseEffects(),useInteraction(),useHandler(),EffectApplier,ItemDefinition,AUTHORING_KEYS,createEffectApplier()"]
---

# Q: Where are authored USE interactions, set-flag effects, content validation and the ItemDefinition seam implemented?

## Answer

Canonical seam: authoredUseEffects() and useInteraction() in src/core/commands/InteractionRules.ts (AuthoredUseInteraction L27, USE_INTERACTIONS L157, AUTHORED_USES L275, PUT_INTERACTIONS L294); useHandler() in src/core/commands/verbs/index.ts L282 consumes them. set-flag writer lives in createEffectApplier()/EffectApplier.ts L154/563. ItemDefinition at src/content/ItemDefinition.ts L2. Validation is split between tools/content/validate.ts validateCards() and src/content/validateContent.ts validateContent(); toolchain generated items come from tools/content/adapt.ts item mapping.

## Outcome

- Signal: useful

## Source Nodes

- authoredUseEffects(),useInteraction(),useHandler(),EffectApplier,ItemDefinition,AUTHORING_KEYS,createEffectApplier()