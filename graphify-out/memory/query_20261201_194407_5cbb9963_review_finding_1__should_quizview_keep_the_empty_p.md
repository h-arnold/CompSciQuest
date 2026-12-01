---
type: "query"
date: "2026-12-01T19:44:07.913791+00:00"
question: "Review finding 1: should quizView keep the empty prompt branch for a quiz with no current question?"
contributor: "graphify"
outcome: "corrected"
source_nodes: ["quizView(),QuizView,.getViewData()"]
---

# Q: Review finding 1: should quizView keep the empty prompt branch for a quiz with no current question?

## Answer

No. The graph located quizView() at viewBuilders.ts:75 but the branch was an out of inventory change driven by a fixture that declared quiz-1 with no questions. The fixture was repaired by test-writer, so the source was reverted to the canonical pre refactor order and the suite stayed green at 809/809.

## Outcome

- Signal: corrected

## Source Nodes

- quizView(),QuizView,.getViewData()