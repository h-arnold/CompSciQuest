---
type: "duplicate-audit"
date: "2026-12-09T11:58:11.385353+00:00"
question: "roomVariantReprint EffectApplier applyStateEffect applyItemEffect endQuiz applySystemEffect variantsOf neutralContext lookHandler Condition flag-set has-item quiz-passed puzzle-solved set-flag item-moved transfer-item grant-item remove-item quiz-ended"
contributor: "graphify"
outcome: "useful"
source_nodes: ["roomVariantReprint", "doesConditionUseFact", "reprintForFact", "EffectApplier", "applyStateEffect", "applyItemEffect", "endQuiz", "applySystemEffect"]
---

# Q: roomVariantReprint EffectApplier applyStateEffect applyItemEffect endQuiz applySystemEffect variantsOf neutralContext lookHandler Condition flag-set has-item quiz-passed puzzle-solved set-flag item-moved transfer-item grant-item remove-item quiz-ended

## Answer

Sole reprint seam is roomVariantReprint() in src/core/effects/roomVariantReprint.ts; EffectApplier is the sole effect mutator. Generalised the matcher to a recursive leaf-fact union and added reprintForFact() so set-flag, item-moved, passed quiz-ended and puzzle-solved append the canonical lookHandler() room message after their primary events. Focused 9 tests and full 1517-test suite green.

## Outcome

- Signal: useful

## Source Nodes

- roomVariantReprint
- doesConditionUseFact
- reprintForFact
- EffectApplier
- applyStateEffect
- applyItemEffect
- endQuiz
- applySystemEffect