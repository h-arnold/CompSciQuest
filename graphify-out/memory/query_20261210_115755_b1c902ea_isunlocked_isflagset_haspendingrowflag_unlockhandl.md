---
type: "query"
date: "2026-12-10T11:57:55.273677+00:00"
question: "isUnlocked isFlagSet hasPendingRowFlag unlockHandler"
contributor: "graphify"
outcome: "useful"
source_nodes: ["isUnlocked()", "isFlagSet()", "hasPendingRowFlag()", "unlockHandler()"]
---

# Q: isUnlocked isFlagSet hasPendingRowFlag unlockHandler

## Answer

Reuse isUnlocked() from verbs/shared.ts for lock-key protection; mirror willChangeFlagState() value semantics in hasPendingRowFlag; unlockHandler keeps Try: when the key is carried and says take-first otherwise.

## Outcome

- Signal: useful

## Source Nodes

- isUnlocked()
- isFlagSet()
- hasPendingRowFlag()
- unlockHandler()