---
type: "query"
date: "2026-12-01T15:32:37.461660+00:00"
question: "Where does the second-talk single-speaker handover belong and why does the C-02 talk ai fixture fail?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["DialogueSystem", "endConversation", "startConversation", "speakingActorIds", "ConversationView", "NameResolver"]
---

# Q: Where does the second-talk single-speaker handover belong and why does the C-02 talk ai fixture fail?

## Answer

The handover belongs in DialogueSystem.react, which reuses endConversation() and startConversation() from ConversationFlow before the new actor answers. Six of seven red tests pass. C-02 still fails because tests/fixtures/menuSpeaker.ts speakerGame() defaults state actorIds to FIRST and SECOND, so WARD_AI_ID has no NpcStateDto, and NameResolver filters bundle actors by state.npcs membership. talk ai resolves as unknown without a production change outside the canonical name resolution contract.

## Outcome

- Signal: useful

## Source Nodes

- DialogueSystem
- endConversation
- startConversation
- speakingActorIds
- ConversationView
- NameResolver