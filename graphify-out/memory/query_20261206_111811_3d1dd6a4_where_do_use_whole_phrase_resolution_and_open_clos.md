---
type: "query"
date: "2026-12-06T11:18:11.961418+00:00"
question: "Where do use whole-phrase resolution and open/close target gating live?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["useCommand(),resolvePair(),openOrClose(),isUnlocked(),flagPrefix(),describeTarget()"]
---

# Q: Where do use whole-phrase resolution and open/close target gating live?

## Answer

useCommand() in src/application/commandResolution.ts resolves the pair before the whole phrase; openOrClose()/isUnlocked()/flagPrefix()/describeTarget() in src/core/commands/verbs/index.ts gate every open target on isUnlocked(). No existing isOpenable owner; the fix is local to each file.

## Outcome

- Signal: useful

## Source Nodes

- useCommand(),resolvePair(),openOrClose(),isUnlocked(),flagPrefix(),describeTarget()