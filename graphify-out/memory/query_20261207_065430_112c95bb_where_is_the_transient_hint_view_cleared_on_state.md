---
type: "query"
date: "2026-12-07T06:54:30.886760+00:00"
question: "Where is the transient hint view cleared on state replacement, and which node rebuilds it from persisted hints?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["Game,hintViews(),GameViewData,HintView,HintStateDto,.getViewData(),.importSave(),.continueGame(),.load()"]
---

# Q: Where is the transient hint view cleared on state replacement, and which node rebuilds it from persisted hints?

## Answer

Game.replaceState() and the successful importGame() branch in src/application/Game.ts own isHintViewSuppressed/isHintViewCleared/hintViewRoomId; hintViews() in src/application/game/viewBuilders.ts L161 rebuilds the view from persisted HintStateDto records, so a restore must leave isHintViewCleared=true. Contract: docs/developer/application-and-ui.md §7.2 L1096.

## Outcome

- Signal: useful

## Source Nodes

- Game,hintViews(),GameViewData,HintView,HintStateDto,.getViewData(),.importSave(),.continueGame(),.load()