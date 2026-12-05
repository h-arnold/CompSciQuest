---
type: "query"
date: "2026-12-05T18:35:22.671613+00:00"
question: "Where are the win-set topics and quiz gating computed, and is there a duplicate owner?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["winSetTopics", "isWon", "areQuizzesPassed", "hasUnpassedQuizAttempt", "ScoreTracker"]
---

# Q: Where are the win-set topics and quiz gating computed, and is there a duplicate owner?

## Answer

winSetTopics(), isWon() and areQuizzesPassed() all live in src/core/lifecycle/Session.ts; isWon and areQuizzesPassed now share winSetTopics. SaveManager.restore reuses isWon and keeps its broader hasUnpassedQuizAttempt guard by design. ScoreTracker's covered+evidence check is per-topic score eligibility, not the win set.

## Outcome

- Signal: useful

## Source Nodes

- winSetTopics
- isWon
- areQuizzesPassed
- hasUnpassedQuizAttempt
- ScoreTracker