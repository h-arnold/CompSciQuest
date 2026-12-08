---
type: "query"
date: "2026-12-08T08:19:55.701922+00:00"
question: "feature-32 S4 CT-ITEM item text resolution resolveItemText ItemDefinition describeTarget useInteraction authoredUseEffects authoredUseRuleEffects takeInteraction takeGate unlockHandler putReplyText"
contributor: "graphify"
outcome: "useful"
source_nodes: ["ItemDefinition", "describeTarget()", "useInteraction()", "authoredUseEffects()", "authoredUseRuleEffects()", "takeInteraction()", "takeGate()", "unlockHandler()", "putReplyText()", "selectText()"]
---

# Q: feature-32 S4 CT-ITEM item text resolution resolveItemText ItemDefinition describeTarget useInteraction authoredUseEffects authoredUseRuleEffects takeInteraction takeGate unlockHandler putReplyText

## Answer

One resolved view in src/core/commands/ItemText.ts (resolveItemText/ResolvedItemText) reused by InteractionRules, describeTarget, takeGate and unlockHandler; no duplicate canonical node; ItemDefinition fields flipped to ConditionalText. Full green blocked only by superseded P-TAKE-01 plain-empty-refusal expectation in tests/parser/VerbHandlers.test.ts (outside implementer paths).

## Outcome

- Signal: useful

## Source Nodes

- ItemDefinition
- describeTarget()
- useInteraction()
- authoredUseEffects()
- authoredUseRuleEffects()
- takeInteraction()
- takeGate()
- unlockHandler()
- putReplyText()
- selectText()
- TurnContext