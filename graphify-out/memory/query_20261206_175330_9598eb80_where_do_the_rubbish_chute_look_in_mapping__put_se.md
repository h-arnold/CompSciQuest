---
type: "query"
date: "2026-12-06T17:53:30.170192+00:00"
question: "Where do the rubbish-chute look-in mapping, put seam and on-item-used hazard live?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["resolveGameCommand(),PUT_INTERACTIONS,putInteraction(),putHandler(),isTriggerMatched()"]
---

# Q: Where do the rubbish-chute look-in mapping, put seam and on-item-used hazard live?

## Answer

The look-in mapping belongs in commandResolution.resolveGameCommand(); the put seam spans interactionTables.PUT_INTERACTIONS, InteractionRules.putInteraction() and verbs.putHandler(); the hazard trigger is HazardSystem.isTriggerMatched() for on-item-used.

## Outcome

- Signal: useful

## Source Nodes

- resolveGameCommand(),PUT_INTERACTIONS,putInteraction(),putHandler(),isTriggerMatched()