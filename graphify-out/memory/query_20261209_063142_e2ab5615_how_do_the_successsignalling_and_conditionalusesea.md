---
type: "query"
date: "2026-12-09T06:31:42.488891+00:00"
question: "How do the SuccessSignalling and ConditionalUseSeam tests exercise the Priya poster targeted use and the confirmation topic?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["SuccessSignalling.test.ts", "ConditionalUseSeam.test.ts", "authoredUseEffects()", "targetedUseShape"]
---

# Q: How do the SuccessSignalling and ConditionalUseSeam tests exercise the Priya poster targeted use and the confirmation topic?

## Answer

Use authoredBundle authoredGame authoredState from tests/fixtures/authored.ts; the poster targeted row lives on item-assistance-gill-sans-font and its effects are applied by targetedUseEffects in InteractionRules; the confirmation topic is topic-priya-recovered-default whose flag gate is priya-reasoning-recovered.

## Outcome

- Signal: useful

## Source Nodes

- SuccessSignalling.test.ts
- ConditionalUseSeam.test.ts
- authoredUseEffects()
- targetedUseShape