---
type: "query"
date: "2026-12-04T17:04:34.479491+00:00"
question: "Where do the bell useText ring prose and the ConditionalUseSeam W6S-03/W6S-04 expectations live?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["items", "ConditionalUseSeam.test.ts", "useTextOf()", "observeUse()", "BELL_COMMANDS"]
---

# Q: Where do the bell useText ring prose and the ConditionalUseSeam W6S-03/W6S-04 expectations live?

## Answer

Canonical node: items (src/content/authored/items.ts, loc L4) holds the authored bell useText.success (L80) and the crank with refusalText but no useText (L81). The reconciled expectations live in ConditionalUseSeam.test.ts (loc L1): W6S-03 now asserts the authored ring for both aliases plus a §5.2 repeat; W6S-04's negative control is the useText-less crank. observeUse (loc L132) takes RuntimeGameState from authoredState, so a prior state DTO must re-enter via authoredState({ ...dto, roomId }).

## Outcome

- Signal: useful

## Source Nodes

- items
- ConditionalUseSeam.test.ts
- useTextOf()
- observeUse()
- BELL_COMMANDS