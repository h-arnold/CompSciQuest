---
type: "query"
date: "2026-11-28T18:00:43.691820+00:00"
question: "What canonical cursor and rngSeed contracts should the four slots-core fixture mistakes assert?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["SaveManager", ".saveSlot()", ".loadSlot()", ".slotSummaries()", "createSaveManager()", "CURSOR_KEY", "GameStateDto", "10. API contracts"]
---

# Q: What canonical cursor and rngSeed contracts should the four slots-core fixture mistakes assert?

## Answer

SaveManager is canonical. An auto slot write writes both the slot key and the cursor key, and the cursor holds the next auto write position, so six writes end with cursor 2. The range guard runs before the cursor is read, so auto writes must still pass a slot number from 1 to 5. A resumed seeded sequence must be built from a clone seeded with the rngSeed actually written into the slot. All 29 slots-core tests and all 962 repository tests now pass.

## Outcome

- Signal: useful

## Source Nodes

- SaveManager
- .saveSlot()
- .loadSlot()
- .slotSummaries()
- createSaveManager()
- CURSOR_KEY
- GameStateDto
- 10. API contracts