---
type: "query"
date: "2026-11-30T15:18:35.283521+00:00"
question: "Which canonical nodes and E2E guards own stale content fixtures after the Relay Tower reauthor?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["ContentBundle,authoredBundle,expectedZone1Counts(),content-generated.spec.ts,engine-issue-10-answer-feedback.spec.ts,production-composition.spec.ts,repeatableHazard,HazardCatalogue,QuizSystem,enterSwitchyardQuiz(),hazardContentFindings(),catalogueIds()"]
---

# Q: Which canonical nodes and E2E guards own stale content fixtures after the Relay Tower reauthor?

## Answer

Graph query located the two collection guards at e2e/engine-issue-10-answer-feedback.spec.ts L1 (switchyard AuthoredQuestion L24, switchyard L26, switchyardQuestions L30) and e2e/production-composition.spec.ts L1 (repeatableHazard L28), plus canonical ContentBundle L18, authoredBundle tests/fixtures/authored.ts L32, expectedZone1Counts() tests/fixtures/zone1.ts L247, content-generated.spec.ts L1, Catalogue/HazardCatalogue L5 and QuizSystem L8.

## Outcome

- Signal: useful

## Source Nodes

- ContentBundle,authoredBundle,expectedZone1Counts(),content-generated.spec.ts,engine-issue-10-answer-feedback.spec.ts,production-composition.spec.ts,repeatableHazard,HazardCatalogue,QuizSystem,enterSwitchyardQuiz(),hazardContentFindings(),catalogueIds()