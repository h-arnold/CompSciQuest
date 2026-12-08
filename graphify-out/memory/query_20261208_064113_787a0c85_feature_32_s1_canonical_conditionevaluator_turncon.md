---
type: "query"
date: "2026-12-08T06:41:13.146708+00:00"
question: "feature-32 S1 canonical ConditionEvaluator TurnContext menuContext for TextSelection tests"
contributor: "graphify"
outcome: "useful"
source_nodes: ["ConditionEvaluator", "createConditionEvaluator()", "TurnContext", "menuContext()", "Condition"]
---

# Q: feature-32 S1 canonical ConditionEvaluator TurnContext menuContext for TextSelection tests

## Answer

Canonical evaluator is createConditionEvaluator() in src/core/rules/ConditionEvaluator.ts L80 (isConditionMet L15); TurnContext in src/core/TurnContext.ts L8; neutral context source is menuContext() in src/core/npcs/TopicMenu.ts L35 to move to src/core/rules/ConditionContext.ts. TextSelection red tests in tests/rules/TextSelection.test.ts delegate to that evaluator.

## Outcome

- Signal: useful

## Source Nodes

- ConditionEvaluator
- createConditionEvaluator()
- TurnContext
- menuContext()
- Condition