---
type: "query"
date: "2026-12-09T12:40:51.631692+00:00"
question: "roomVariantReprint() reprintForFact() applyStateEffect() endQuiz() QuizSystem quiz-passed flag-changed lookHandler()"
contributor: "graphify"
outcome: "useful"
source_nodes: ["endQuiz()", "reprintForFact()", "applyStateEffect()", "QuizSystem", "roomVariantReprint()", "lookHandler()", "roomVariantReprint.ts"]
---

# Q: roomVariantReprint() reprintForFact() applyStateEffect() endQuiz() QuizSystem quiz-passed flag-changed lookHandler()

## Answer

Canonical seam: QuizSystem.createQuizSystem().handle answer emits end-quiz before onPass set-flag; EffectApplier.endQuiz() L451 calls reprintForFact() L163 while quiz-passed flag false, so roomVariantReprint() (src/core/effects/roomVariantReprint.ts L47) emits stale pre-pass variant. Room text is look-shaped via lookHandler() (src/core/commands/verbs/worldHandlers.ts L52). Existing RoomVariantReprint.test.ts at 600-line cap; new file tests/effects/QuizPassReprint.test.ts.

## Outcome

- Signal: useful

## Source Nodes

- endQuiz()
- reprintForFact()
- applyStateEffect()
- QuizSystem
- roomVariantReprint()
- lookHandler()
- roomVariantReprint.ts