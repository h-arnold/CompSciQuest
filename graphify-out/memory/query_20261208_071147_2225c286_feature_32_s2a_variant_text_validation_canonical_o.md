---
type: "query"
date: "2026-12-08T07:11:47.762703+00:00"
question: "feature-32 S2a variant text validation canonical owners ConditionValidation ConditionEntailment VariantTextValidation SelfVisit validateContent checkContentIds sharedFindings"
contributor: "graphify"
outcome: "useful"
source_nodes: ["conditionProblems", "variantTextProblems", "textVariantsOf", "selfVisitProblems", "doesEntail", "isExclusive", "literalKey", "variantTextOf", "conditionTargetsOf", "validateContent"]
---

# Q: feature-32 S2a variant text validation canonical owners ConditionValidation ConditionEntailment VariantTextValidation SelfVisit validateContent checkContentIds sharedFindings

## Answer

Single owners added: conditionProblems/ConditionTargets/conditionTargetsOf in src/core/rules/ConditionValidation.ts; literalKey/doesEntail/isExclusive moved to src/core/rules/ConditionEntailment.ts with topic-complete literal; textVariantsOf/variantTextProblems/variantConditionProblems in src/content/VariantTextValidation.ts; selfVisitProblems in src/content/SelfVisit.ts. refusalTextFindings retired into itemShape variantTextShape. Edges are leads confirmed in source.

## Outcome

- Signal: useful

## Source Nodes

- conditionProblems
- variantTextProblems
- textVariantsOf
- selfVisitProblems
- doesEntail
- isExclusive
- literalKey
- variantTextOf
- conditionTargetsOf
- validateContent
- checkContentIds
- sharedFindings