---
type: "query"
date: "2026-12-07T02:23:46.921218+00:00"
question: "Where do putResultText, the unknown verb handler and unlockHandler live after the verbs split?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["putResultText(),UNKNOWN_COMMAND_MESSAGE,unlockHandler(),itemHandlers.ts,worldHandlers.ts,fixtureHandlers.ts"]
---

# Q: Where do putResultText, the unknown verb handler and unlockHandler live after the verbs split?

## Answer

putResultText and the take-from-container line are in src/core/commands/verbs/itemHandlers.ts; the unknown handler (fixedMessage, UNKNOWN_COMMAND_MESSAGE) is in worldHandlers.ts; unlockHandler is in fixtureHandlers.ts. index.ts is only a barrel.

## Outcome

- Signal: useful

## Source Nodes

- putResultText(),UNKNOWN_COMMAND_MESSAGE,unlockHandler(),itemHandlers.ts,worldHandlers.ts,fixtureHandlers.ts