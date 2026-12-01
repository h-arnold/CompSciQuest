---
type: "query"
date: "2026-12-01T19:05:55.394519+00:00"
question: "Which nodes own quizView(), the quiz bundle fixtures and the active-quiz view wiring for the conversation-session fixture fix?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["quizView() QuizView quizBundle() withActiveQuiz() menuBundle() sessionBundle() quizState() startQuiz() QuizQuestion"]
---

# Q: Which nodes own quizView(), the quiz bundle fixtures and the active-quiz view wiring for the conversation-session fixture fix?

## Answer

quizView() at src/application/game/viewBuilders.ts:75 owns the active-quiz-to-QuizView mapping; QuizView shape is at src/application/GameViewData.ts:31; the two test fixtures are quizBundle() at tests/npcs/QuizSessionHandoff.test.ts:27 (with quizState() at :54) and withActiveQuiz()/menuBundle() at tests/npcs/ConversationMenuSelection.test.ts:51/:36; sessionBundle() at tests/fixtures/conversationSession.ts:80 supplies quiz-1 with empty questionIds; startQuiz() at src/core/effects/EffectApplier.ts:362 and QuizQuestion at src/core/combat/QuizQuestion.ts:2 own the question catalogue contract. The canonical view owner is quizView(); the fix belongs in the test fixtures, not the view builder.

## Outcome

- Signal: useful

## Source Nodes

- quizView() QuizView quizBundle() withActiveQuiz() menuBundle() sessionBundle() quizState() startQuiz() QuizQuestion