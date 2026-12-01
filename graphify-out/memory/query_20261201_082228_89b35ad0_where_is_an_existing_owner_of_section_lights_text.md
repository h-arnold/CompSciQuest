---
type: "query"
date: "2026-12-01T08:22:28.728239+00:00"
question: "Where is an existing owner of section lights text and puzzle item protection before adding new helpers?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["describeScenery()", "isConditionMet()", "InteractionRules.ts"]
---

# Q: Where is an existing owner of section lights text and puzzle item protection before adding new helpers?

## Answer

describeScenery() owns scenery replies and ConditionEvaluator owns evaluation; neither derives flag-based repair text nor protects items required by unsolved puzzles. Added focused SectionLights.ts and PuzzleItemProtection.ts beside InteractionRules.ts.

## Outcome

- Signal: useful

## Source Nodes

- describeScenery()
- isConditionMet()
- InteractionRules.ts