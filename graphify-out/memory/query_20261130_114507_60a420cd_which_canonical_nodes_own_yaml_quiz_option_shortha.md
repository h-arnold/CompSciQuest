---
type: "query"
date: "2026-11-30T11:45:07.564825+00:00"
question: "Which canonical nodes own YAML quiz option shorthand to DTO mapping and generated question emission (GEN-QOPT-01/02)?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["bundleOf()", "optionTextOf()", "generateContent()", "cleanEntry()", "emitCatalogue()", "QuizQuestion"]
---

# Q: Which canonical nodes own YAML quiz option shorthand to DTO mapping and generated question emission (GEN-QOPT-01/02)?

## Answer

bundleOf() at tools/content/adapt.ts owns YAML to canonical QuizQuestion.options mapping via optionTextOf(). generateContent() at tools/content/generate.ts emits questions through the canonical adapter. cleanEntry() and emitCatalogue() emit the file. normaliseOptionText() at src/application/commandResolution.ts is runtime player-answer normalisation, a different concern.

## Outcome

- Signal: useful

## Source Nodes

- bundleOf()
- optionTextOf()
- generateContent()
- cleanEntry()
- emitCatalogue()
- QuizQuestion