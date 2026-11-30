---
type: "query"
date: "2026-11-30T10:11:10.585357+00:00"
question: "After adding the targeted-use seam, are there duplicate canonical nodes or bypasses of the targetedUses hubs?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["targetedUseEffects(),targetedUseFindings(),targetedUseShape,targetedUseEffectShape,ItemDefinition,useInteraction(),validateCards()"]
---

# Q: After adding the targeted-use seam, are there duplicate canonical nodes or bypasses of the targetedUses hubs?

## Answer

No bypass: grep over src and tools found targetedUses only in the six owned files (ItemDefinition, InteractionRules, schema, adapt, common, validate). New graph nodes are singular: targetedUseEffects() at InteractionRules L438, targetedUseFindings() at common.ts L266, targetedUseShape/targetedUseEffectShape at schema.ts L33-L34. Top god nodes unchanged (vitest, ContentBundle, GameEvent). Test-local TargetedUseRow helpers are test scaffolding, not a second production definition.

## Outcome

- Signal: useful

## Source Nodes

- targetedUseEffects(),targetedUseFindings(),targetedUseShape,targetedUseEffectShape,ItemDefinition,useInteraction(),validateCards()