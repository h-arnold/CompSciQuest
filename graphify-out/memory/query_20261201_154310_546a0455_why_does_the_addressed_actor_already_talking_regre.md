---
type: "query"
date: "2026-12-01T15:43:10.104788+00:00"
question: "Why does the addressed-actor-already-talking regression fail and where is the single speaker handover gated?"
contributor: "graphify"
outcome: "corrected"
correction: "Addressing an already talking actor must still end every other speaker, independent of startConversation(); regression test added, fake-DOM panel test deleted."
source_nodes: ["DialogueSystem", "endOtherConversations()", "speakingActorIds()", "endConversation()", "ConversationView", "speakerGame()"]
---

# Q: Why does the addressed-actor-already-talking regression fail and where is the single speaker handover gated?

## Answer

The gated handover is DialogueSystem.endOtherConversations() at src/core/npcs/DialogueSystem.ts L53, called only when the addressed actor is not already TALKING_STATE at L127-L130. The new C-01 regression seeds two talkers and addresses one of them, so the helper is skipped and speakingActorIds() still reports both. Canonical endConversation() is in conversation-flow/ConversationLifecycle.ts L28 and ConversationView in src/application/GameViewData.ts L44. Docs now own the second-talk handoff at docs/developer/npcs.md section 4 step 1.

## Outcome

- Signal: corrected
- Correction: Addressing an already talking actor must still end every other speaker, independent of startConversation(); regression test added, fake-DOM panel test deleted.

## Source Nodes

- DialogueSystem
- endOtherConversations()
- speakingActorIds()
- endConversation()
- ConversationView
- speakerGame()