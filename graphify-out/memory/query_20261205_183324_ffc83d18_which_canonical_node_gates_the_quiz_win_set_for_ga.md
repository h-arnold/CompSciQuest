---
type: "query"
date: "2026-12-05T18:33:24.602537+00:00"
question: "Which canonical node gates the quiz win set for game-won and restore?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["areQuizzesPassed()", "isWon()", "createSession()", ".restore()", "hasUnpassedQuizAttempt()", ".getByAreaId()"]
---

# Q: Which canonical node gates the quiz win set for game-won and restore?

## Answer

areQuizzesPassed() in src/core/lifecycle/Session.ts builds a passed set from quiz-passed flags and same-batch quiz-ended events but filters bundle.quizzes.all only by question count, missing the topicId win-set filter; isWon() builds the canonical win set and SaveManager.restore reuses isWon with its own hasUnpassedQuizAttempt guard.

## Outcome

- Signal: useful

## Source Nodes

- areQuizzesPassed()
- isWon()
- createSession()
- .restore()
- hasUnpassedQuizAttempt()
- .getByAreaId()