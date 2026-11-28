---
type: "query"
date: "2026-11-28T17:57:56.868569+00:00"
question: "Which hand built SaveManager fakes in tests need the new slot methods so typecheck stays green?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["SaveManager", "FakeSaveManager", "RecordingSaveManager", "makeGameDependencies()", "fixtureSaveManager()", "LoadResult"]
---

# Q: Which hand built SaveManager fakes in tests need the new slot methods so typecheck stays green?

## Answer

SaveManager at src/application/SaveManager.ts L33 is canonical. The fakes are FakeSaveManager at tests/fixtures/uiSetup.ts L45, RecordingSaveManager at tests/persistence/engine-issue-24-autosave.test.ts L61 and tests/persistence/engine-issue-24-freshstart.test.ts L40, makeGameDependencies at tests/fixtures/persistence.ts L433, the object literal in tests/fixtures/ducks.ts, and the literals in tests/saveload/LoadConfirmation.test.ts, tests/turn/Game.test.ts and tests/turn/TurnPipeline.test.ts. tests/fixtures/slots.ts now supplies noOpSlotStubs, FAILED_SLOT_LOAD and EMPTY_SLOT_SUMMARIES. Typecheck and eslint pass. No duplicate canonical node found.

## Outcome

- Signal: useful

## Source Nodes

- SaveManager
- FakeSaveManager
- RecordingSaveManager
- makeGameDependencies()
- fixtureSaveManager()
- LoadResult