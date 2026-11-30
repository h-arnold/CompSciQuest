---
type: "query"
date: "2026-11-30T10:03:14.940477+00:00"
question: "Where is item schema, effect validation and generation owned in toolchain?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["itemShape,EFFECT_KINDS,allEffects(),validateCards(),Effect,parseCardSet()"]
---

# Q: Where is item schema, effect validation and generation owned in toolchain?

## Answer

itemShape/KINDS/parseCardSet in tools/content/schema.ts; EFFECT_KINDS/allEffects()/effectList() in tools/content/gates/common.ts; validateCards() in tools/content/validate.ts; adapt.ts item mapping; generateContent() in tools/content/generate.ts; Effect union in src/core/effects/Effect.ts

## Outcome

- Signal: useful

## Source Nodes

- itemShape,EFFECT_KINDS,allEffects(),validateCards(),Effect,parseCardSet()