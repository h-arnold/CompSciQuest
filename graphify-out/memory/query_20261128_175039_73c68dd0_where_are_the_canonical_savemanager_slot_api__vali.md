---
type: "query"
date: "2026-11-28T17:50:39.826371+00:00"
question: "Where are the canonical SaveManager slot API, validation reasons and in-memory persistence fixtures for the slots-core red tests?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["SaveManager", "SaveDto", "LoadFailureReason", "MemoryStorage", "FixedClock", "10. API contracts"]
---

# Q: Where are the canonical SaveManager slot API, validation reasons and in-memory persistence fixtures for the slots-core red tests?

## Answer

SaveManager at src/application/SaveManager.ts L33 is the canonical owner of buildDto, save, load, validate and restore. The slot methods do not exist yet in the graph, so no duplicate canonical node was found. LoadFailureReason at src/application/SaveDto.ts L10 owns the five failure reasons. Storage schema sections 2, 8, 9, 10, 11 and 12 settle keys, reasons, quarantine and the slot API. MemoryStorage, FixedClock and loadSaveManager in tests/fixtures/persistence.ts are the deterministic fakes. All 29 new tests fail with the missing slot method as asserted.

## Outcome

- Signal: useful

## Source Nodes

- SaveManager
- SaveDto
- LoadFailureReason
- MemoryStorage
- FixedClock
- 10. API contracts