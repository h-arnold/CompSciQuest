---
type: "query"
date: "2026-12-05T16:14:49.375099+00:00"
question: "Where is the item-slip-tooth use row on item-counting-ratchet owned and what prose does it return?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["USE_INTERACTIONS,item-slip-tooth,useInteraction(),interactionTables.ts"]
---

# Q: Where is the item-slip-tooth use row on item-counting-ratchet owned and what prose does it return?

## Answer

USE_INTERACTIONS row in src/core/commands/interactionTables.ts L46-52 owns it; only the success text changed (pry under rim, lift cousin's extra +1 tooth). useInteraction() in InteractionRules.ts consumes the table.

## Outcome

- Signal: useful

## Source Nodes

- USE_INTERACTIONS,item-slip-tooth,useInteraction(),interactionTables.ts