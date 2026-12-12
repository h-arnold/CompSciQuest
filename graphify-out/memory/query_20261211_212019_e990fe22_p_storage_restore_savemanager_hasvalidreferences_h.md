---
type: "query"
date: "2026-12-11T21:20:19.173499+00:00"
question: "p-storage-restore SaveManager hasValidReferences hasValidSchedule continueGame restore"
contributor: "graphify"
outcome: "useful"
---

# Q: p-storage-restore SaveManager hasValidReferences hasValidSchedule continueGame restore

## Answer

Extended hasValidReferences via haveExistingIds (npc/room inventories in hasValidPositionReferences, visitedRooms in hasValidProgressReferences, new hasValidEntityRecordReferences for hazards/puzzles/hints keys), added hasOptionalNumber(repeatEveryTurns) to hasValidSchedule, routed Game.continueGame through saveManager.restore. Targeted 60/60, persistence+saveload 137/137, full suite 1788/1788 passed; scoped eslint/prettier clean; repo lint has 2 pre-existing errors in untouched BrowserSpeech.ts.

## Outcome

- Signal: useful