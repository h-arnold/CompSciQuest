---
type: "query"
date: "2026-12-06T23:24:36.188945+00:00"
question: "How does puzzle item protection reach a quiz-passed requirement and an authored give transfer?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["isItemRequiredByUnsolvedPuzzle(),requiredFlags(),conversationTransfer(),transferItem(),protectionQuiz()"]
---

# Q: How does puzzle item protection reach a quiz-passed requirement and an authored give transfer?

## Answer

Seed quiz-passed:<quizId> from the requirement and protect the item through the topic's started-quiz onPass flag; an authored give transfer must bypass the protection refusal.

## Outcome

- Signal: useful

## Source Nodes

- isItemRequiredByUnsolvedPuzzle(),requiredFlags(),conversationTransfer(),transferItem(),protectionQuiz()