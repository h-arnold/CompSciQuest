---
type: "query"
date: "2026-12-06T21:59:22.280233+00:00"
question: "Which test derives the committed tutorial save fixture through persistence code?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["TutorialSkipFixture.test.ts", "deriveSkipEnvelope()", "FIXTURE", "SaveManager", ".buildDto()", "createInitial()", "ensureProgressRow()", "persistence.ts", "MemoryStorage", "FixedClock"]
---

# Q: Which test derives the committed tutorial save fixture through persistence code?

## Answer

TutorialSkipFixture.test.ts: deriveSkipEnvelope() builds the skip envelope with createInitial(), createFromDto(), ensureProgressRow() and SaveManager.buildDto(); the fixture tests/fixtures/saves/tutorial-complete.json is regenerated from that derivation, never shaped by hand.

## Outcome

- Signal: useful

## Source Nodes

- TutorialSkipFixture.test.ts
- deriveSkipEnvelope()
- FIXTURE
- SaveManager
- .buildDto()
- createInitial()
- ensureProgressRow()
- persistence.ts
- MemoryStorage
- FixedClock
- loadContent()