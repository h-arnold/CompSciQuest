---
type: "query"
date: "2026-12-01T15:25:07.353867+00:00"
question: "Where do the canonical single speaker handover, conversation view enumeration, bare integer topic selection and conversation end ordering live for slice-menu-speaker?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["ConversationView", "GameViewData", ".getViewData()", "menuLabel()", "activeTopicsFor()", "TALKING_STATE", "speakingActorIds()", "endConversation()", "startConversation()", "bareAnswerCommand()"]
---

# Q: Where do the canonical single speaker handover, conversation view enumeration, bare integer topic selection and conversation end ordering live for slice-menu-speaker?

## Answer

Canonical nodes: ConversationView and GameViewData in src/application/GameViewData.ts; .getViewData() and menuLabel() in src/application/Game.ts; activeTopicsFor() in src/core/npcs/TopicMenu.ts; TALKING_STATE and speakingActorIds() in src/core/npcs/conversation-flow/ConversationState.ts; endConversation() and startConversation() in src/core/npcs/conversation-flow/ConversationLifecycle.ts; bareAnswerCommand() and resolveGameCommand() in src/application/commandResolution.ts; ConversationPanel.refresh() in src/ui/ConversationPanel.ts. The second talk is not yet an end trigger; the singular ConversationView owns the handover.

## Outcome

- Signal: useful

## Source Nodes

- ConversationView
- GameViewData
- .getViewData()
- menuLabel()
- activeTopicsFor()
- TALKING_STATE
- speakingActorIds()
- endConversation()
- startConversation()
- bareAnswerCommand()
- resolveGameCommand()
- ConversationPanel