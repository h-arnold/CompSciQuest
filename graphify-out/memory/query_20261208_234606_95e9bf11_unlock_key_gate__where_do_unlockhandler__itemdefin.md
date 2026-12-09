---
type: "query"
date: "2026-12-08T23:46:06.443887+00:00"
question: "unlock-key gate: where do unlockHandler, ItemDefinition, unlockKeyFindings, collectUnlockKeyFlags and emitUnlockKeyEdges live and do they duplicate or bypass an existing owner?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["unlockHandler()", "UnlockKey", "unlockKeyFindings()", "collectUnlockKeyFlags()", "emitUnlockKeyEdges()", "FIELD_PRIORITY"]
---

# Q: unlock-key gate: where do unlockHandler, ItemDefinition, unlockKeyFindings, collectUnlockKeyFlags and emitUnlockKeyEdges live and do they duplicate or bypass an existing owner?

## Answer

Single owners confirmed: unlockHandler/unlockKeysRefusal in src/core/commands/verbs/fixtureHandlers.ts; UnlockKey in src/content/ItemDefinition.ts; unlockKeyFindings in tools/content/gates/common.ts called from validate.ts; collectUnlockKeyFlags in tools/content/graph/nodes.ts; emitUnlockKeyEdges in tools/content/graph/entities.ts; FIELD_PRIORITY in tools/content/graph/types.ts. No duplicate canonical owner and no bypass found.

## Outcome

- Signal: useful

## Source Nodes

- unlockHandler()
- UnlockKey
- unlockKeyFindings()
- collectUnlockKeyFlags()
- emitUnlockKeyEdges()
- FIELD_PRIORITY