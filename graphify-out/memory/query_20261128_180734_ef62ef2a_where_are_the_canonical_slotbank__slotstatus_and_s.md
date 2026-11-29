---
type: "query"
date: "2026-11-28T18:07:34.145941+00:00"
question: "Where are the canonical SlotBank, SlotStatus and SlotSummary definitions and what should the fixture do?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["SaveManager", "SlotBank", "SlotStatus", "SlotSummary", "SlotsSaveManager", "noOpSlotStubs", "10. API contracts"]
---

# Q: Where are the canonical SlotBank, SlotStatus and SlotSummary definitions and what should the fixture do?

## Answer

SlotBank, SlotStatus and SlotSummary are owned by src/application/SaveManager.ts at L40, L41 and L43. tests/fixtures/slots.ts previously defined duplicates at L23, L24 and L26. The fixture now imports them for local typing, re-exports them from the canonical module with export type from, and keeps SlotsSaveManager, FAILED_SLOT_LOAD, EMPTY_SLOT_SUMMARIES and noOpSlotStubs. No expectation changed. Typecheck passes, all 29 slot tests pass and all 962 repository tests pass.

## Outcome

- Signal: useful

## Source Nodes

- SaveManager
- SlotBank
- SlotStatus
- SlotSummary
- SlotsSaveManager
- noOpSlotStubs
- 10. API contracts