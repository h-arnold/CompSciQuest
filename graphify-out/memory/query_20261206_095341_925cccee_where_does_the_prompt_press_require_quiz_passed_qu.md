---
type: "query"
date: "2026-12-06T09:53:41.917375+00:00"
question: "Where does the prompt press require quiz-passed:quiz-testimony in AUTHORED_USES?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["AUTHORED_USES,useInteraction(),interactionTables.ts,PRESS_REQUIREMENTS"]
---

# Q: Where does the prompt press require quiz-passed:quiz-testimony in AUTHORED_USES?

## Answer

src/core/commands/interactionTables.ts L187-199: the item-press-handle/item-prompt-press row in room-prompt-press; requires now lists seven flags including quiz-passed:quiz-testimony, matching the quiz-assistance-orientation precedent at L118. useInteraction() in InteractionRules.ts L392 reads AUTHORED_USES; ScoreTracker L146 writes the quiz flag.

## Outcome

- Signal: useful

## Source Nodes

- AUTHORED_USES,useInteraction(),interactionTables.ts,PRESS_REQUIREMENTS