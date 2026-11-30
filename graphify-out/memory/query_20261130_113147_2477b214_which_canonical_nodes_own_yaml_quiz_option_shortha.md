---
type: "query"
date: "2026-11-30T11:31:47.452477+00:00"
question: "Which canonical nodes own YAML quiz option shorthand to DTO mapping for generator and bundle?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["bundleOf(),strings(),generateContent(),collectCard(),cleanEntry(),emitCatalogue(),QuizQuestion"]
---

# Q: Which canonical nodes own YAML quiz option shorthand to DTO mapping for generator and bundle?

## Answer

bundleOf() at tools/content/adapt.ts:L70 with strings() at L24 and question mapping at L216-L224 is the single canonical adapter; generateContent() at tools/content/generate.ts:L179 and collectCard() at L162 emit questions through cleanEntry() at tools/content/emit.ts:L21 and emitCatalogue() at L38; QuizQuestion at src/core/combat/QuizQuestion.ts:L2 pins readonly string[] options. The second labels in tests/fixtures/contentToolchain.ts are dynamic-import interface seams, not competing owners.

## Outcome

- Signal: useful

## Source Nodes

- bundleOf(),strings(),generateContent(),collectCard(),cleanEntry(),emitCatalogue(),QuizQuestion