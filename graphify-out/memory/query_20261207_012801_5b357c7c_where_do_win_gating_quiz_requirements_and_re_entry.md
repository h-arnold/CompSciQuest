---
type: "query"
date: "2026-12-07T01:28:01.261910+00:00"
question: "Where do win-gating quiz requirements and re-entry protection live after the win-and-reentry slice?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["winSetTopics()", "winGatingQuizzes()", "isItemRequiredByUnsolvedPuzzle()", "FlagProducer"]
---

# Q: Where do win-gating quiz requirements and re-entry protection live after the win-and-reentry slice?

## Answer

WinSet.ts owns winSetTopics() and winGatingQuizzes(); PuzzleItemProtection.ts seeds unpassed win-gating quiz flags and keeps a visited exit seeded while a room-scoped producer can produce a needed flag.

## Outcome

- Signal: useful

## Source Nodes

- winSetTopics()
- winGatingQuizzes()
- isItemRequiredByUnsolvedPuzzle()
- FlagProducer