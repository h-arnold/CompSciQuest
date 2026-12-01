---
type: "query"
date: "2026-12-01T15:44:43.926087+00:00"
question: "Where do the canonical single speaker handover, conversation view enumeration, bare integer topic selection and conversation end ordering live for slice-menu-speaker?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["DialogueSystem", "endOtherConversations", "startConversation", "endConversation", "ConversationView", "ConversationPanel", "bareAnswerCommand", "menuLabel"]
---

# Q: Where do the canonical single speaker handover, conversation view enumeration, bare integer topic selection and conversation end ordering live for slice-menu-speaker?

## Answer

Expanded via graph vocab: [dialogue, conversation, speaker, numbered, option, menu, handover, endconversation, startconversation, bare, actor, region]. endOtherConversations() at src/core/npcs/DialogueSystem.ts L53 ends all other speakers; react() L127 calls it for every addressed actor including an already-talking one. startConversation()/endConversation() in conversation-flow/ConversationLifecycle.ts L9/L28. ConversationView at GameViewData.ts L44 has actorId, actorName, prompt?, options[{index,label}], exposed as conversation at L68. ConversationPanel src/ui/ConversationPanel.ts L6. Bare integer via bareAnswerCommand() commandResolution.ts L397 and exactOptionAnswerCommand() L442; menuLabel() Game.ts L104. bye clears via farewell() DialogueSystem.ts L72; leaving room via isLeavingRoom() TurnClassification.ts L6.

## Outcome

- Signal: useful

## Source Nodes

- DialogueSystem
- endOtherConversations
- startConversation
- endConversation
- ConversationView
- ConversationPanel
- bareAnswerCommand
- menuLabel