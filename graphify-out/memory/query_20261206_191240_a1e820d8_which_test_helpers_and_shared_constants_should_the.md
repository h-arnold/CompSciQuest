---
type: "query"
date: "2026-12-06T19:12:40.917873+00:00"
question: "Which test helpers and shared constants should the rubbish-chute tests use after review RC-REV-01/04/05/07/08?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["PutInteraction,PUT_INTERACTIONS,CARRYING_PUT_REFUSAL,createNameResolver(),AreaDefinition"]
---

# Q: Which test helpers and shared constants should the rubbish-chute tests use after review RC-REV-01/04/05/07/08?

## Answer

Type the put-row helpers with PutInteraction from interactionTables, select the wildcard row by itemId === undefined, import CARRYING_PUT_REFUSAL from verbs/index and FIXED_USE_REFUSAL from tests/fixtures/booleProducers, guard RC-CMD-09/10 with createNameResolver().resolve, and derive starting lives from AreaDefinition.lives.

## Outcome

- Signal: useful

## Source Nodes

- PutInteraction,PUT_INTERACTIONS,CARRYING_PUT_REFUSAL,createNameResolver(),AreaDefinition