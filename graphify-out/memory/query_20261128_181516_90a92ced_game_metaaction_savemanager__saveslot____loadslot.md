---
type: "query"
date: "2026-11-28T18:15:16.206143+00:00"
question: "Game MetaAction SaveManager .saveSlot() .loadSlot() .slotSummaries() .dispatch() .getViewData() GameViewData Random .seed() GameState"
contributor: "graphify"
outcome: "useful"
source_nodes: ["Game", "MetaAction", "SaveManager", "GameViewData", ".saveSlot()", ".loadSlot()", ".slotSummaries()", ".getViewData()"]
---

# Q: Game MetaAction SaveManager .saveSlot() .loadSlot() .slotSummaries() .dispatch() .getViewData() GameViewData Random .seed() GameState

## Answer

Canonical owners: MetaAction in src/application/MetaAction.ts L2 owns the pure meta action classification; Game in src/application/Game.ts L47 owns slot interception, post observer area arrival detection and .getViewData(); SaveManager in src/application/SaveManager.ts L52 owns .saveSlot() L58, .loadSlot() L59 and .slotSummaries() L60; GameViewData in src/application/GameViewData.ts L52 owns the optional slots field. No duplicate production owner was found.

## Outcome

- Signal: useful

## Source Nodes

- Game
- MetaAction
- SaveManager
- GameViewData
- .saveSlot()
- .loadSlot()
- .slotSummaries()
- .getViewData()