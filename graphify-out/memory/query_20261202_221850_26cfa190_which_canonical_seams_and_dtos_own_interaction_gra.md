---
type: "query"
date: "2026-12-02T22:18:50.770197+00:00"
question: "Which canonical seams and DTOs own interaction graph construction?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["buildCatalogues()", "emitCatalogue()", "cleanEntry()", "bundleOf()", "ContentBundle", "Puzzle", "Hazard", "HintSequence", "Quiz", "Condition"]
---

# Q: Which canonical seams and DTOs own interaction graph construction?

## Answer

buildCatalogues() in tools/content/generate.ts is the single validated build seam; emitCatalogueIndexed()/buildLineIndex() in tools/content/emit.ts provide the generated line index; emitInteractionGraph() in tools/content/graph.ts derives nodes and EXTRACTED links from those entries via bundleOf()/cleanEntry(), reusing ContentBundle, Puzzle, Hazard, HintSequence, Quiz, Condition and Effect canonical shapes.

## Outcome

- Signal: useful

## Source Nodes

- buildCatalogues()
- emitCatalogue()
- cleanEntry()
- bundleOf()
- ContentBundle
- Puzzle
- Hazard
- HintSequence
- Quiz
- Condition
- Effect
- conversation-topics.ts