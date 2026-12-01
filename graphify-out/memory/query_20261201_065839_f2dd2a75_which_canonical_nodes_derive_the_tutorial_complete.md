---
type: "query"
date: "2026-12-01T06:58:39.523804+00:00"
question: "Which canonical nodes derive the tutorial-complete save fixture envelope after the Pattern Mill regeneration?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["deriveSkipEnvelope()", "SaveManager.ts", "createInitial()", "createFromDto()", "ensureProgressRow()", "FIXED_ISO", "Committed save fixtures", "TutorialSkipFixture.test.ts"]
---

# Q: Which canonical nodes derive the tutorial-complete save fixture envelope after the Pattern Mill regeneration?

## Answer

deriveSkipEnvelope() in tests/persistence/TutorialSkipFixture.test.ts is the canonical derivation. It calls loadContent(), createInitial(), createFromDto(), ensureProgressRow() and SaveManager.buildDto() (src/application/SaveManager.ts). docs/developer/testing.md 'Committed save fixtures' requires fixtures be produced by game persistence code, never shaped by hand. FIXED_ISO in tests/fixtures/persistence.ts keeps savedAt fixed via FixedClock().

## Outcome

- Signal: useful

## Source Nodes

- deriveSkipEnvelope()
- SaveManager.ts
- createInitial()
- createFromDto()
- ensureProgressRow()
- FIXED_ISO
- Committed save fixtures
- TutorialSkipFixture.test.ts