---
type: "query"
date: "2026-12-06T09:50:50.886210+00:00"
question: "Where does the press quiz gate live and how is quiz-passed seeded in tests?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["AUTHORED_USES,PRESS_REQUIREMENTS,pressRequirementFlags(),useInteraction()"]
---

# Q: Where does the press quiz gate live and how is quiz-passed seeded in tests?

## Answer

The press row is AUTHORED_USES in src/core/commands/interactionTables.ts (requires at L190); tests seed PRESS_REQUIREMENTS in tests/fixtures/booleProducers.ts L63; authoredUseEffects uses isFlagSet, which reads state.flags, and ScoreTracker writes quiz-passed:<id> flags.

## Outcome

- Signal: useful

## Source Nodes

- AUTHORED_USES,PRESS_REQUIREMENTS,pressRequirementFlags(),useInteraction()