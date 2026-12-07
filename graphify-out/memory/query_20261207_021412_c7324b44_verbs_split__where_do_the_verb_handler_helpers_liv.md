---
type: "query"
date: "2026-12-07T02:14:12.506193+00:00"
question: "verbs-split: where do the verb handler helpers live after splitting src/core/commands/verbs/index.ts by domain?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["shared.ts", "fixtureHandlers.ts", "itemHandlers.ts", "worldHandlers.ts", "registry.ts", "getCommandHandler", "HANDLERS"]
---

# Q: verbs-split: where do the verb handler helpers live after splitting src/core/commands/verbs/index.ts by domain?

## Answer

Shared TurnContext/bundle helpers live in src/core/commands/verbs/shared.ts (message, visibleOwners, visibleContainerName, ContainerOwner, visibleContainerOwner, isVisible, hasItem, flagPrefix, isUnlocked, isOpenable, describeTarget); fixture open/close/unlock in fixtureHandlers.ts; put/use/take in itemHandlers.ts; room/world/status handlers plus UNKNOWN_COMMAND_MESSAGE in worldHandlers.ts; HANDLERS, handlerFor and getCommandHandler in registry.ts; index.ts only re-exports the public surface.

## Outcome

- Signal: useful

## Source Nodes

- shared.ts
- fixtureHandlers.ts
- itemHandlers.ts
- worldHandlers.ts
- registry.ts
- getCommandHandler
- HANDLERS