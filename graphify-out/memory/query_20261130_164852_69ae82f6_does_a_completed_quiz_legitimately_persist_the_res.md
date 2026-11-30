---
type: "query"
date: "2026-11-30T16:48:52.563778+00:00"
question: "Does a completed quiz legitimately persist the reset quiz shape (endQuiz calls resetQuiz, index 0, questionIds [], answers [], activeQuizId omitted)?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["resetQuiz(),QuizSystem,endQuiz,QuizStateDto"]
---

# Q: Does a completed quiz legitimately persist the reset quiz shape (endQuiz calls resetQuiz, index 0, questionIds [], answers [], activeQuizId omitted)?

## Answer

Yes. EffectApplier.ts endQuiz (L425) calls resetQuiz (L349) which assigns state.quiz = { questionIds: [], index: 0, correctCount: 0, answers: [] } before emitting quiz-ended. QuizStateDto (storage-schema.md §3.2) declares activeQuizId as optional, omitted when no quiz is active. tests/fixtures/persistence.ts:150 pins the same shape. Verified live in the browser: after passing quiz-relay-prologue the saved quiz is exactly the reset shape and the quiz panel is hidden. Fixture expectation is stale, not a code defect.

## Outcome

- Signal: useful

## Source Nodes

- resetQuiz(),QuizSystem,endQuiz,QuizStateDto