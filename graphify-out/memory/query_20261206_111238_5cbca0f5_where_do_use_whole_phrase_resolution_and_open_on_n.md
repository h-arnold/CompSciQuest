---
type: "query"
date: "2026-12-06T11:12:38.949640+00:00"
question: "Where do use whole-phrase resolution and open-on-non-openable target live?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["useCommand()", "openOrClose()", "isUnlocked()", "NameResolver", "hasShortName()", "resolveGameCommand()"]
---

# Q: Where do use whole-phrase resolution and open-on-non-openable target live?

## Answer

useCommand() in src/application/commandResolution.ts tries resolvePair() before the whole phrase; openOrClose() in src/core/commands/verbs/index.ts checks isUnlocked() for every visible target. NameResolver/hasShortName explain the dot/dot sigil ambiguity.

## Outcome

- Signal: useful

## Source Nodes

- useCommand()
- openOrClose()
- isUnlocked()
- NameResolver
- hasShortName()
- resolveGameCommand()