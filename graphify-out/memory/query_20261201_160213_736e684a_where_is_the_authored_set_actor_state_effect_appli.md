---
type: "query"
date: "2026-12-01T16:02:13.869883+00:00"
question: "Where is the authored set-actor-state effect applied and why does it clear the engine talking role for C-05?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["applyTopicEffects()", "respondToTopic()", "speakIdleTopic()", "TALKING_STATE", "speakingActorIds()", "ConversationView", "farewell()", "isLeavingRoom()"]
---

# Q: Where is the authored set-actor-state effect applied and why does it clear the engine talking role for C-05?

## Answer

applyTopicEffects() in src/core/npcs/conversation-flow/TopicResponse.ts L109 applies every topic effect through the canonical applier at L142. An authored set-actor-state then overwrites npc.stateId with a presentation state, so speakingActorIds() in src/core/npcs/conversation-flow/ConversationState.ts L37 no longer sees TALKING_STATE at L10, Game.getViewData() in src/application/Game.ts L53 hides the ConversationView in src/application/GameViewData.ts L44, and a bare integer cannot select an enumerated topic. The conversation role must survive a presentation change unless a real conversation-ended is emitted. Farewell at src/core/npcs/DialogueSystem.ts L72 and isLeavingRoom at TurnClassification.ts L6 remain the genuine end paths.

## Outcome

- Signal: useful

## Source Nodes

- applyTopicEffects()
- respondToTopic()
- speakIdleTopic()
- TALKING_STATE
- speakingActorIds()
- ConversationView
- farewell()
- isLeavingRoom()