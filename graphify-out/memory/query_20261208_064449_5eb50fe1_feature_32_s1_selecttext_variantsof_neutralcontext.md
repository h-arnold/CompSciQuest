---
type: "query"
date: "2026-12-08T06:44:49.068860+00:00"
question: "feature-32 S1 selectText variantsOf neutralContext ConditionEvaluator TurnContext TopicMenu menuContext ContentBundle GameState isConditionMet"
contributor: "graphify"
outcome: "useful"
source_nodes: ["createConditionEvaluator()", "ConditionEvaluator", "TurnContext", "menuContext()", "ContentBundle", "GameState", "Condition"]
---

# Q: feature-32 S1 selectText variantsOf neutralContext ConditionEvaluator TurnContext TopicMenu menuContext ContentBundle GameState isConditionMet

## Answer

selectText delegates to createConditionEvaluator in ConditionEvaluator.ts L80; neutralContext moves menuContext from TopicMenu.ts L35; ConditionalText and variantsOf are new singletons; no duplicate canonical nodes for the new labels

## Outcome

- Signal: useful

## Source Nodes

- createConditionEvaluator()
- ConditionEvaluator
- TurnContext
- menuContext()
- ContentBundle
- GameState
- Condition