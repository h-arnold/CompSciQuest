---
type: "query"
date: "2026-12-01T19:05:50.385164+00:00"
question: "Which engine channels carry task success and failure feedback to the player, and where is the success signalling contract documented?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["completingTopic()", "afterTopic()", "SolvedGate", "rewardMessages()", "ConversationTopic", "TopicResolver", "PuzzleSystem", "QuizSystem", "HintSystem"]
---

# Q: Which engine channels carry task success and failure feedback to the player, and where is the success signalling contract documented?

## Answer

Graph trace identified completingTopic() and afterTopic() in tests/npcs/SuccessSignalling.test.ts, rewardMessages() in the duplicate completion test, and the ConversationTopic, TopicResolver, PuzzleSystem, QuizSystem and HintSystem nodes. The developer contract is docs/developer/npcs.md §4 Success signalling, which the new content rule links to.

## Outcome

- Signal: useful

## Source Nodes

- completingTopic()
- afterTopic()
- SolvedGate
- rewardMessages()
- ConversationTopic
- TopicResolver
- PuzzleSystem
- QuizSystem
- HintSystem