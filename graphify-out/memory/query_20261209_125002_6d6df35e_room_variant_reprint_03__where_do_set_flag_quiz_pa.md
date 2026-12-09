---
type: "query"
date: "2026-12-09T12:50:02.536331+00:00"
question: "ROOM-VARIANT-REPRINT-03: where do set-flag quiz-passed facts and endQuiz reprints live, and are there duplicate owners or bypass hubs after the fix?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["applyStateEffect()", "reprintForFact()", "reprintForFacts()", "endQuiz()", "quizIdFromPassedFlag()", "quizPassedFlagFor()", "roomVariantReprint()"]
---

# Q: ROOM-VARIANT-REPRINT-03: where do set-flag quiz-passed facts and endQuiz reprints live, and are there duplicate owners or bypass hubs after the fix?

## Answer

applyStateEffect and reprint helpers moved to src/core/effects/applyStateEffect.ts (primary export applyStateEffect, helper reprintForFact); quiz flag helpers added to the roomVariantReprint fact owner; endQuiz gated on quiz-passed flag already set. No duplicate canonical definitions, no new hub, no new cross-layer edge or cycle; bypass literals unchanged.

## Outcome

- Signal: useful

## Source Nodes

- applyStateEffect()
- reprintForFact()
- reprintForFacts()
- endQuiz()
- quizIdFromPassedFlag()
- quizPassedFlagFor()
- roomVariantReprint()