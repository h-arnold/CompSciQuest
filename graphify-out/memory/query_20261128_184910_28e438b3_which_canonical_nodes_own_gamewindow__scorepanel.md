---
type: "query"
date: "2026-11-28T18:49:10.868066+00:00"
question: "Which canonical nodes own GameWindow, ScorePanel, SaveControls, SaveActions, GameViewData.slots, SlotSummary and the save-slot and load-slot meta actions for the slots UI slice?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["GameWindow", ".refreshPanels()", "SaveControls", "SaveActions", "ScorePanel", "GameViewData", "SlotSummary"]
---

# Q: Which canonical nodes own GameWindow, ScorePanel, SaveControls, SaveActions, GameViewData.slots, SlotSummary and the save-slot and load-slot meta actions for the slots UI slice?

## Answer

GameWindow at src/ui/GameWindow.ts L34 mounts the aside panels and .refreshPanels() at L221 passes GameViewData. SaveControls at src/ui/SaveControls.ts L13 owns SaveActions. ScorePanel at src/ui/ScorePanel.ts L27 is the sibling view data panel. GameViewData at src/application/GameViewData.ts L53 supplies optional slots. SlotSummary at src/application/SaveManager.ts L43 is the canonical row shape. MetaAction at src/application/MetaAction.ts owns the typed aliases.

## Outcome

- Signal: useful

## Source Nodes

- GameWindow
- .refreshPanels()
- SaveControls
- SaveActions
- ScorePanel
- GameViewData
- SlotSummary