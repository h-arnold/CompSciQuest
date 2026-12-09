---
type: "query"
date: "2026-12-09T04:08:48.719583+00:00"
question: "Where are the variant text enumerator, topic response selection and their canonical owners?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["textVariantsOf", "variantConditionProblems", "variantTextProblems", "variantsOf", "selectText", "ConversationTopic", "speakIdleTopic", "responseFor", "respondToTopic", "handleIdleTopic"]
---

# Q: Where are the variant text enumerator, topic response selection and their canonical owners?

## Answer

VariantTextValidation.ts owns textVariantsOf() (src/content/VariantTextValidation.ts L93), variantConditionProblems() (L167) and variantTextProblems() (L291); ConditionalText.ts owns variantsOf() (src/content/ConditionalText.ts L27); TextSelection.ts owns selectText() (src/core/rules/TextSelection.ts L12); ConversationTopic.ts declares ConversationTopic (src/core/npcs/ConversationTopic.ts L7); TopicResponse.ts owns speakIdleTopic() (L54), responseFor() (L76), respondToTopic() (L293) and handleIdleTopic() (L428). S2 tests live in tests/content/VariantTextRegistry.test.ts, tests/npcs/ResponseVariantSelection.test.ts and tests/persistence/VariantResponsePersistence.test.ts.

## Outcome

- Signal: useful

## Source Nodes

- textVariantsOf
- variantConditionProblems
- variantTextProblems
- variantsOf
- selectText
- ConversationTopic
- speakIdleTopic
- responseFor
- respondToTopic
- handleIdleTopic