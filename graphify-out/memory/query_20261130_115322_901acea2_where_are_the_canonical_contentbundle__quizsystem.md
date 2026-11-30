---
type: "query"
date: "2026-11-30T11:53:22.511597+00:00"
question: "Where are the canonical ContentBundle, QuizSystem, HintSystem and HintSequence owners for re-anchoring quiz/hint Vitest fixtures after the Relay Tower card regeneration?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["ContentBundle,QuizSystem,HintSystem,HintSequence,EffectApplier,ConversationFlow,QuizFlow.test.ts,HintRetry.test.ts,QuizHintWiring.test.ts"]
---

# Q: Where are the canonical ContentBundle, QuizSystem, HintSystem and HintSequence owners for re-anchoring quiz/hint Vitest fixtures after the Relay Tower card regeneration?

## Answer

Start at ContentBundle (src/content/ContentBundle.ts:18), QuizSystem (src/core/combat/QuizSystem.ts:8), HintSystem (src/core/hints/HintSystem.ts:13) and HintSequence (src/core/hints/HintSequence.ts:11). The generated bundles src/content/authored/quizzes.ts and hints.ts supply accepted IDs and counts (15 quizzes, 19 hints); node-exited comes from the exit-node effect in EffectApplier.ts:301 applied by applyTopicEffects in ConversationFlow.ts:126, and hint view precedence runs in HintSystem.resolveContext at :82.

## Outcome

- Signal: useful

## Source Nodes

- ContentBundle,QuizSystem,HintSystem,HintSequence,EffectApplier,ConversationFlow,QuizFlow.test.ts,HintRetry.test.ts,QuizHintWiring.test.ts