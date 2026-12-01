---
type: "query"
date: "2026-12-01T19:44:07.792846+00:00"
question: "Cleanup: where are quizView, the bare integer comment and the catch-all comment owned?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["quizView(),bareAnswerCommand(),findDefaultTopic(),isDefaultTopic(),conversationOf(),.getViewData()"]
---

# Q: Cleanup: where are quizView, the bare integer comment and the catch-all comment owned?

## Answer

Expansion quizView() activeQuizState() bareAnswerCommand() conversationOf() activeTopicsFor() findDefaultTopic() isDefaultTopic() TopicMenu.ts commandResolution.ts TopicSelection.ts .getViewData() farewell(). Query cited quizView() at src/application/game/viewBuilders.ts:75, QuizView at GameViewData.ts:31, bareAnswerCommand() at commandResolution.ts:308, findDefaultTopic() and isDefaultTopic() at TopicSelection.ts:145,59, conversationOf() at ConversationState.ts:26 and .getViewData() at Game.ts:53. Edits were confined to those located lines.

## Outcome

- Signal: useful

## Source Nodes

- quizView(),bareAnswerCommand(),findDefaultTopic(),isDefaultTopic(),conversationOf(),.getViewData()