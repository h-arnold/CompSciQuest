---
type: "query"
date: "2026-12-01T17:55:50.032391+00:00"
question: "Which tests and fixtures pin retired conversation behaviour and which kept files import the shared wardW7Fixes fixture before the conversation session refactor?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["talkingState()", "TALKING", "inferAskActor()", "wardW7Fixes.ts", "CommandTable.test.ts", "HelpOutput.test.ts", "NpcGates.test.ts", "npcs.ts", "wardW7Infrastructure.ts"]
---

# Q: Which tests and fixtures pin retired conversation behaviour and which kept files import the shared wardW7Fixes fixture before the conversation session refactor?

## Answer

Deleted the 41 named Category A/B test/fixture files. The canonical conversation seam nodes are talkingState() in tests/npcs/ConversationNodes.test.ts, TALKING in tests/fixtures/npcs.ts and inferAskActor() in src/application/commandResolution.ts. The shared wardW7Fixes.ts fixture was also imported by seven kept Category C tests (ArrivalScenery, W7ExitFeedback, UnlockTargetNudge, Round2UnlockRefusal, W7UnlockCommands, W7GateFeedback, W7RoomHints) for generic unlock/gate/hint fixtures, so its non-conversation exports were preserved verbatim in tests/fixtures/wardW7Infrastructure.ts and those imports repointed. tests/fixtures/npcs.ts rebuilt its TALKING constant as the authored SPEAKING state.

## Outcome

- Signal: useful

## Source Nodes

- talkingState()
- TALKING
- inferAskActor()
- wardW7Fixes.ts
- CommandTable.test.ts
- HelpOutput.test.ts
- NpcGates.test.ts
- npcs.ts
- wardW7Infrastructure.ts