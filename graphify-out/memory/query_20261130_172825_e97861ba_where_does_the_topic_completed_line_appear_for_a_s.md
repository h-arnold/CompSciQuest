---
type: "query"
date: "2026-11-30T17:28:25.233222+00:00"
question: "Where does the Topic completed line appear for a shared-topic quiz, and what does the dial turn show?"
contributor: "graphify"
outcome: "corrected"
source_nodes: ["quizEnded,topic-completed,endQuiz,resetQuiz()"]
---

# Q: Where does the Topic completed line appear for a shared-topic quiz, and what does the dial turn show?

## Answer

Game.ts suppresses repeat topic-completed events (submit() filters repeats against the turn's pre-existing completedTopics). The completion line belongs to the turn whose effects first complete the topic: for tutorial-mechanics that is the orientation quiz pass turn (onPass carries complete-topic), and for the mill's shared topics the first quiz of that topic. The Assistance Ward dial turn shows the dial success text and the teaching-zone checkpoint line only, and its calibrate puzzle solve is silent. w7-full-win's quiz loop therefore pins the line on each topic's first quiz and its absence on later ones.

## Outcome

- Signal: corrected

## Source Nodes

- quizEnded,topic-completed,endQuiz,resetQuiz()