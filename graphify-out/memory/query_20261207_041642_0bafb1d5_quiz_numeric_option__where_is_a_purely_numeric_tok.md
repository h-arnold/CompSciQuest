---
type: "query"
date: "2026-12-07T04:16:42.853287+00:00"
question: "quiz-numeric-option: where is a purely numeric token intercepted before the numeric answer seam?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["exactOptionAnswerCommand() bareAnswerCommand() answerCommand() resolveGameCommand() QuizSystem"]
---

# Q: quiz-numeric-option: where is a purely numeric token intercepted before the numeric answer seam?

## Answer

exactOptionAnswerCommand() in src/application/commandResolution.ts matches exact option text before resolveGameCommand() reaches bareAnswerCommand()/answerCommand(); guard the text seam on a digits-only phrase so the 1-based number always wins. QNO-12 (01) still flows to Number('01')=1; QNO-13 (unsafe integer) is rejected by bareAnswerCommand's Number.isSafeInteger guard and stays unknown.

## Outcome

- Signal: useful

## Source Nodes

- exactOptionAnswerCommand() bareAnswerCommand() answerCommand() resolveGameCommand() QuizSystem