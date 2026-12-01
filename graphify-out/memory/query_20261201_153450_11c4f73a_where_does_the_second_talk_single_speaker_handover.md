---
type: "query"
date: "2026-12-01T15:34:50.929917+00:00"
question: "Where does the second-talk single-speaker handover belong and why does the C-02 talk ai fixture fail?"
contributor: "graphify"
outcome: "corrected"
correction: "Pass actorIds: [FIRST_ACTOR_ID, WARD_AI_ID] in the C-02 test setup; no assertion changed."
source_nodes: ["NameResolver", ".resolve()", "speakerGame()", "NpcStateDto", "ConversationView"]
---

# Q: Where does the second-talk single-speaker handover belong and why does the C-02 talk ai fixture fail?

## Answer

Canonical handover is in DialogueSystem and ConversationFlow; the C-02 red failure after the source fix was a fixture gap, not a product gap. speakerGame() defaulted actorIds to the two fixture speakers, so WARD_AI_ID had no NpcStateDto and NameResolver.resolve() filtered the ai alias out at src/core/commands/NameResolver.ts L46. The C-02 setup now passes actorIds explicitly; ConversationView remains the canonical view owner.

## Outcome

- Signal: corrected
- Correction: Pass actorIds: [FIRST_ACTOR_ID, WARD_AI_ID] in the C-02 test setup; no assertion changed.

## Source Nodes

- NameResolver
- .resolve()
- speakerGame()
- NpcStateDto
- ConversationView