---
type: "query"
date: "2026-12-07T19:36:16.955141+00:00"
question: "PUT_INTERACTIONS putInteraction() TargetedPut cartridgeChuteRow() wildcardChuteRow() chuteRows() RubbishChutePut.test.ts putHandler() interactionTables.ts"
contributor: "graphify"
outcome: "useful"
source_nodes: ["PUT_INTERACTIONS", "putInteraction()", "cartridgeChuteRow()", "wildcardChuteRow()", "chuteRows()"]
---

# Q: PUT_INTERACTIONS putInteraction() TargetedPut cartridgeChuteRow() wildcardChuteRow() chuteRows() RubbishChutePut.test.ts putHandler() interactionTables.ts

## Answer

Graph located PUT_INTERACTIONS (src/core/commands/interactionTables.ts L220), PutInteraction (L25), putInteraction() (src/core/commands/InteractionRules.ts L427), cartridgeChuteRow()/wildcardChuteRow()/chuteRows() (tests/turn/RubbishChutePut.test.ts L60/L51/L45) and the rubbishChute fixture. Confirmed in source: both chute rows were the only table rows targeting item-rubbish-chute; removed them; the card in src/content/authored/items.ts now owns both.

## Outcome

- Signal: useful

## Source Nodes

- PUT_INTERACTIONS
- putInteraction()
- cartridgeChuteRow()
- wildcardChuteRow()
- chuteRows()