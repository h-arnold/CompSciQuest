---
type: "query"
date: "2026-12-01T08:28:39.082776+00:00"
question: "ExpANSION: ratchet plate 'section lights' 'hint ladder' seedStorage import putInteraction() useHandler() HintSystem explicitHint() SaveManager 'browser save seeding'"
contributor: "graphify"
outcome: "useful"
source_nodes: ["seedStorage", "ratchetFixture", "platesFixture", "sectionLightsText", "putInteraction", "useHandler", "SaveManager"]
---

# Q: ExpANSION: ratchet plate 'section lights' 'hint ladder' seedStorage import putInteraction() useHandler() HintSystem explicitHint() SaveManager 'browser save seeding'

## Answer

Browser seeding uses e2e/helpers.ts seedStorage() and a valid v1 DTO; authored Pattern Mill IDs come from ratchetFixture() and platesFixture() in tests/turn/PatternMillInteractions.test.ts; section lights reply is sectionLightsText() in src/core/commands/SectionLights.ts.

## Outcome

- Signal: useful

## Source Nodes

- seedStorage
- ratchetFixture
- platesFixture
- sectionLightsText
- putInteraction
- useHandler
- SaveManager