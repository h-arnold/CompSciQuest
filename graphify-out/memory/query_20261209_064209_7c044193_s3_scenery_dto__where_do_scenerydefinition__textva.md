---
type: "query"
date: "2026-12-09T06:42:09.011632+00:00"
question: "S3 scenery-dto: where do SceneryDefinition, textVariantsOf, sceneryOwnersIn, describeScenery and isExclusive live and what reads them?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["SceneryDefinition", "textVariantsOf", "sceneryOwnersIn", "describeScenery", "isExclusive"]
---

# Q: S3 scenery-dto: where do SceneryDefinition, textVariantsOf, sceneryOwnersIn, describeScenery and isExclusive live and what reads them?

## Answer

Canonical SceneryDefinition is src/content/SceneryDefinition.ts; textVariantsOf/groupExclusivityProblems are in src/content/VariantTextValidation.ts; sceneryOwnersIn is in src/core/commands/NameScoping.ts and is delegated by sceneryInRoom in InteractionRules.ts, where describeScenery now uses selectText; isExclusive is in src/core/rules/ConditionEntailment.ts. The legacy table entry shape was renamed LegacySceneryEntry and merges by ID behind card scenery.

## Outcome

- Signal: useful

## Source Nodes

- SceneryDefinition
- textVariantsOf
- sceneryOwnersIn
- describeScenery
- isExclusive