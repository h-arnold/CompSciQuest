---
type: "query"
date: "2026-12-04T15:13:08.244483+00:00"
question: "Where do the w7-followups rows live: repeat-unlock guard, plain-use seam, leading-article use resolution?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["unlockHandler() useInteraction() useCommand() authoredUseEffects() AUTHORED_USES resolveGameCommand()"]
---

# Q: Where do the w7-followups rows live: repeat-unlock guard, plain-use seam, leading-article use resolution?

## Answer

unlockHandler() (src/core/commands/verbs/index.ts L184) is canonical for the unlock repeat guard with isUnlocked() at L85; useInteraction() (src/core/commands/InteractionRules.ts L310) is canonical for the plain-use seam with authoredUseEffects() L219 and the engine rows in AUTHORED_USES/USE_INTERACTIONS (interactionTables.ts L26/L75); useCommand() (src/application/commandResolution.ts L203) is canonical for use-phrase resolution and the leading-article strip, with LEADING_ARTICLES (src/core/displayNames.ts L6).

## Outcome

- Signal: useful

## Source Nodes

- unlockHandler() useInteraction() useCommand() authoredUseEffects() AUTHORED_USES resolveGameCommand()