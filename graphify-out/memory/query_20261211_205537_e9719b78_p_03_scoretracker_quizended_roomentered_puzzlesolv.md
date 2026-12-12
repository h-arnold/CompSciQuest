---
type: "query"
date: "2026-12-11T20:55:37.927639+00:00"
question: "P-03 ScoreTracker quizEnded roomEntered puzzleSolved covered evidence SpecTopicCatalogue getByRoomId canonical gate owner"
contributor: "graphify"
outcome: "useful"
source_nodes: ["ScoreTracker", "quizEnded", "roomEntered", "puzzleSolved", "SpecTopicCatalogue", "getByRoomId"]
---

# Q: P-03 ScoreTracker quizEnded roomEntered puzzleSolved covered evidence SpecTopicCatalogue getByRoomId canonical gate owner

## Answer

Canonical gate owner is puzzleSolved() in src/core/scoring/ScoreTracker.ts L102 with mirror gate L109-L120; quizEnded() L135 and roomEntered() L83 are the ungated paths to extend; SpecTopicCatalogue.getByRoomId() in src/core/scoring/SpecTopicCatalogue.ts L6 supplies room-mapped topics. P-03 red tests written in tests/w7/score-consistency.test.ts against this node.

## Outcome

- Signal: useful

## Source Nodes

- ScoreTracker
- quizEnded
- roomEntered
- puzzleSolved
- SpecTopicCatalogue
- getByRoomId