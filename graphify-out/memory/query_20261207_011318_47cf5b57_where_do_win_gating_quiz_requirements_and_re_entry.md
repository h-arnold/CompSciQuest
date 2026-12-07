---
type: "query"
date: "2026-12-07T01:13:18.691381+00:00"
question: "Where do win-gating quiz requirements and re-entry gate producers enter puzzle item protection?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["isItemRequiredByUnsolvedPuzzle(),seedExitPreconditions(),winSetTopics(),areQuizzesPassed(),AUTHORED_USES"]
---

# Q: Where do win-gating quiz requirements and re-entry gate producers enter puzzle item protection?

## Answer

PuzzleItemProtection.ts seeds unsolved puzzle requirements and (seedExitPreconditions) exit preconditions, then closes over flag producers and compares with interactionFlagsForItem. Win-gating quizzes are filtered by winSetTopics/areQuizzesPassed in Session.ts; a visited exit target currently releases unconditionally even when a room-scoped AUTHORED_USES/targetedUses producer in that room can still produce a needed flag.

## Outcome

- Signal: useful

## Source Nodes

- isItemRequiredByUnsolvedPuzzle(),seedExitPreconditions(),winSetTopics(),areQuizzesPassed(),AUTHORED_USES