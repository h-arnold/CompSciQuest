---
type: "query"
date: "2026-12-11T21:17:24.121809+00:00"
question: "SaveManager restore validate hasValidReferences hasValidSchedule nextAutoSlot continueGame createFromDto refreshMaxima"
contributor: "graphify"
outcome: "useful"
source_nodes: ["SaveManager,hasValidReferences(),hasValidSchedule(),refreshMaxima(),createFromDto(),.continueGame()"]
---

# Q: SaveManager restore validate hasValidReferences hasValidSchedule nextAutoSlot continueGame createFromDto refreshMaxima

## Answer

Canonical nodes for p-storage-restore: SaveManager src/application/SaveManager.ts L54, hasValidReferences L341, hasValidSchedule L187, refreshMaxima L365, restore L501, continueGame src/application/Game.ts L512, createFromDto src/core/GameState.ts L93. Red tests written in tests/persistence/SaveManager.test.ts, Restore.test.ts, SaveSlots.test.ts; dangling DTO builders in tests/fixtures/persistence.ts.

## Outcome

- Signal: useful

## Source Nodes

- SaveManager,hasValidReferences(),hasValidSchedule(),refreshMaxima(),createFromDto(),.continueGame()