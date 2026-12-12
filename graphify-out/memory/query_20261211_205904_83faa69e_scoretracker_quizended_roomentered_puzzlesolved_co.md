---
type: "query"
date: "2026-12-11T20:59:04.525043+00:00"
question: "ScoreTracker quizEnded roomEntered puzzleSolved covered evidence SpecTopicCatalogue getByRoomId"
contributor: "graphify"
outcome: "useful"
source_nodes: ["ScoreTracker", "quizEnded", "roomEntered", "puzzleSolved", "SpecTopicCatalogue", "getByRoomId"]
---

# Q: ScoreTracker quizEnded roomEntered puzzleSolved covered evidence SpecTopicCatalogue getByRoomId

## Answer

isCoveredWithEvidence in ScoreTracker gates quizEnded and roomEntered mirroring puzzleSolved; bundle undefined suppresses quiz and room score-changed including zero delta

## Outcome

- Signal: useful

## Source Nodes

- ScoreTracker
- quizEnded
- roomEntered
- puzzleSolved
- SpecTopicCatalogue
- getByRoomId