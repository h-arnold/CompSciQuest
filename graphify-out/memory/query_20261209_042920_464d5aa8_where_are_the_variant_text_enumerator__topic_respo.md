---
type: "query"
date: "2026-12-09T04:29:20.189872+00:00"
question: "Where are the variant text enumerator, topic response selection and their call sites?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["textVariantsOf", "variantTextProblems", "variantConditionProblems", "ConversationTopic", "responseFor", "selectText", "variantsOf", "collectFlagsFromVariants", "emitVariantEdges", "sharedFindings"]
---

# Q: Where are the variant text enumerator, topic response selection and their call sites?

## Answer

VariantTextValidation.ts is the one registry-driven enumerator (VARIANT_TEXT_FIELDS keyed by owner kind, textVariantsOf). ConversationTopic.responses is ConditionalText[] and TopicResponse.responseFor keeps the strategy index pick then delegates to selectText. Call sites updated together: validateContent, adapt.sharedFindings, contentIds.variantConditionFindings, graph nodes/entities.

## Outcome

- Signal: useful

## Source Nodes

- textVariantsOf
- variantTextProblems
- variantConditionProblems
- ConversationTopic
- responseFor
- selectText
- variantsOf
- collectFlagsFromVariants
- emitVariantEdges
- sharedFindings