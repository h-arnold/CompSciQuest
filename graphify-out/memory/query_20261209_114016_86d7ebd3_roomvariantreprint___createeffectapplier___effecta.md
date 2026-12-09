---
type: "query"
date: "2026-12-09T11:40:16.032326+00:00"
question: "roomVariantReprint() createEffectApplier() EffectApplier lookHandler() neutralContext() Condition ConditionEvaluator RoomSummary RoomVariantReprint.test.ts"
contributor: "graphify"
outcome: "useful"
source_nodes: ["src_core_effects_roomvariantreprint_roomvariantreprint,src_core_effects_effectapplier_effectapplier,src_core_commands_verbs_worldhandlers_lookhandler,src_core_rules_conditionevaluator_conditionevaluator,src_core_rules_condition_context"]
---

# Q: roomVariantReprint() createEffectApplier() EffectApplier lookHandler() neutralContext() Condition ConditionEvaluator RoomSummary RoomVariantReprint.test.ts

## Answer

Canonical seam is roomVariantReprint() at src/core/effects/roomVariantReprint.ts L28 (currently doesConditionUseFlag() L16 supports only flag-set); room text derives from lookHandler() at src/core/commands/verbs/worldHandlers.ts L52 via RoomSummary at src/core/events/GameEvent.ts L4; effects applied by EffectApplier at src/core/effects/EffectApplier.ts L30 (createEffectApplier() L567, applyStateEffect() L150). Test helpers lookMessageEventFor()/authoredWhyHereTurn()/selectTopicTurn() live in tests/effects/RoomVariantReprint.test.ts.

## Outcome

- Signal: useful

## Source Nodes

- src_core_effects_roomvariantreprint_roomvariantreprint,src_core_effects_effectapplier_effectapplier,src_core_commands_verbs_worldhandlers_lookhandler,src_core_rules_conditionevaluator_conditionevaluator,src_core_rules_condition_context