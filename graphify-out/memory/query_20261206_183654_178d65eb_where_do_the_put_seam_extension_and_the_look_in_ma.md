---
type: "query"
date: "2026-12-06T18:36:54.781544+00:00"
question: "Where do the put seam extension and the look-in mapping live and what do they reuse?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["putInteraction(), PutInteraction, PUT_INTERACTIONS, putHandler(), putRefusal(), lookCommand(), resolveGameCommand(), CARRYING_PUT_REFUSAL"]
---

# Q: Where do the put seam extension and the look-in mapping live and what do they reuse?

## Answer

putInteraction() in InteractionRules.ts now returns PutInteractionOutcome (matched, effects, isDestructive) from PUT_INTERACTIONS in interactionTables.ts, preferring an item-specific row over a wildcard row; putHandler() in verbs/index.ts consumes it via putRefusal(), and resolveGameCommand() maps look in|inside|into to use through lookCommand() only for item IDs. No canonical label is duplicated and no hub is bypassed.

## Outcome

- Signal: useful

## Source Nodes

- putInteraction(), PutInteraction, PUT_INTERACTIONS, putHandler(), putRefusal(), lookCommand(), resolveGameCommand(), CARRYING_PUT_REFUSAL