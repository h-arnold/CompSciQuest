---
type: "query"
date: "2026-12-01T18:20:43.780396+00:00"
question: "Where are the conversation session lifecycle, activeTopicsFor menu selection, Game.getViewData conversation source, endQuiz session close and the npc content special keyword gate implemented?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["startConversation(),endConversation(),DialogueSystem,activeTopicsFor(),.getViewData(),createFromDto(),EffectApplier,createSession(),validateContent()"]
---

# Q: Where are the conversation session lifecycle, activeTopicsFor menu selection, Game.getViewData conversation source, endQuiz session close and the npc content special keyword gate implemented?

## Answer

Canonical nodes: startConversation() and endConversation() in src/core/npcs/conversation-flow/ConversationLifecycle.ts, DialogueSystem.ts, activeTopicsFor() in src/core/npcs/TopicMenu.ts, .getViewData() in src/application/Game.ts, createFromDto() in src/core/GameState.ts, EffectApplier.ts endQuiz, createSession() in src/core/lifecycle/Session.ts, validateContent()/checkNpc in tools/content. These are the owners the conversation-session-refactor red suites pin; the runtime conversation field and retired-keyword gate modes are the new behaviour under test.

## Outcome

- Signal: useful

## Source Nodes

- startConversation(),endConversation(),DialogueSystem,activeTopicsFor(),.getViewData(),createFromDto(),EffectApplier,createSession(),validateContent()