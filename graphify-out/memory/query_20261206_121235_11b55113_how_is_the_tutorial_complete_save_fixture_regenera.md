---
type: "query"
date: "2026-12-06T12:12:35.563429+00:00"
question: "How is the tutorial-complete save fixture regenerated when generated content gains a non-portable fixture?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["TutorialSkipFixture.test.ts", "deriveSkipEnvelope()", "SaveManager"]
---

# Q: How is the tutorial-complete save fixture regenerated when generated content gains a non-portable fixture?

## Answer

Instrument the 'equals the state the game persistence code derives' test in tests/persistence/TutorialSkipFixture.test.ts to write JSON.stringify(deriveSkipEnvelope(), null, 2), run it, copy the scratch output over tests/fixtures/saves/tutorial-complete.json, git checkout the test file, prettier --write the fixture, re-run vitest.

## Outcome

- Signal: useful

## Source Nodes

- TutorialSkipFixture.test.ts
- deriveSkipEnvelope()
- SaveManager