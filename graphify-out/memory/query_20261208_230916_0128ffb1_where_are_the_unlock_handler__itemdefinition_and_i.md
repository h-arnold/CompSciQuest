---
type: "query"
date: "2026-12-08T23:09:16.709865+00:00"
question: "Where are the unlock handler, ItemDefinition and interaction-graph FIELD_PRIORITY seams for the unlock-key gate slice?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["unlockHandler(),ItemDefinition,EffectApplier,interactionFlagsForItem(),parseCardSet(),validateCards(),FIELD_PRIORITY,w7UnlockBundle()"]
---

# Q: Where are the unlock handler, ItemDefinition and interaction-graph FIELD_PRIORITY seams for the unlock-key gate slice?

## Answer

unlockHandler() src/core/commands/verbs/fixtureHandlers.ts:L77; ItemDefinition src/content/ItemDefinition.ts:L19 (TargetedPut L9); EffectApplier src/core/effects/EffectApplier.ts:L29 (.apply L30); interactionFlagsForItem() src/core/commands/InteractionRules.ts:L45; parseCardSet() tools/content/schema.ts:L505; validateCards() tools/content/validate.ts:L55; FIELD_PRIORITY tools/content/graph/types.ts:L80; w7UnlockBundle() tests/fixtures/wardW7Infrastructure.ts:L35; targetedUsesOf() tests/turn/TargetedUseFlags.test.ts:L49. UnlockKey/unlockKeys have no exact graph node at this commit.

## Outcome

- Signal: useful

## Source Nodes

- unlockHandler(),ItemDefinition,EffectApplier,interactionFlagsForItem(),parseCardSet(),validateCards(),FIELD_PRIORITY,w7UnlockBundle()