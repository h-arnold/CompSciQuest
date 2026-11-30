---
type: "query"
date: "2026-11-30T16:18:14.155736+00:00"
question: "Where does the Topic completed line appear for the Assistance Ward orientation checkpoint, and what does the save quiz state hold after completion?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["ward-give-feedback.spec.ts"]
---

# Q: Where does the Topic completed line appear for the Assistance Ward orientation checkpoint, and what does the save quiz state hold after completion?

## Answer

Game.ts L452 filters a repeat topic-completed for the transcript: the orientation quiz onPass carries complete-topic tutorial-mechanics, so the completion line Topic completed: Game orientation. appears at the quiz pass turn; the dial turn shows only the dial use text and the puzzle onSolve message. spec-topics.ts has tutorial-mechanics titled Game orientation.

## Outcome

- Signal: useful

## Source Nodes

- ward-give-feedback.spec.ts