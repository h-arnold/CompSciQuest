---
type: "query"
date: "2026-12-04T15:20:16.192638+00:00"
question: "which handler owns unlock success and the already-unlocked no-op"
contributor: "graphify"
outcome: "useful"
source_nodes: ["getCommandHandler"]
---

# Q: which handler owns unlock success and the already-unlocked no-op

## Answer

unlockHandler() in src/core/commands/verbs/index.ts (L184): isUnlocked() guard at L224-228 returns the fixed 'It is already unlocked.' line with no set-flag; success path at L229-239 emits set-flag <prefix>-unlocked:<id> = true plus unlockText/fallback message

## Outcome

- Signal: useful

## Source Nodes

- getCommandHandler