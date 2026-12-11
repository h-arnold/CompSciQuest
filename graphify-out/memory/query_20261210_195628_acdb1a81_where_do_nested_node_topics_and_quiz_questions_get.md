---
type: "query"
date: "2026-12-10T19:56:28.222600+00:00"
question: "Where do nested node topics and quiz questions get printed, and how deep may a heading go?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["nodeLines", "questionLines", "heading", "plainHeading", "markdown.ts"]
---

# Q: Where do nested node topics and quiz questions get printed, and how deep may a heading go?

## Answer

nodeLines() in actors-topics.ts and questionLines() in puzzles-quizzes.ts printed nested entries via heading(level+1), producing H7 under an H6 artefact heading. Fixed by printing bold non-heading labels through boldLabel() in markdown.ts.

## Outcome

- Signal: useful

## Source Nodes

- nodeLines
- questionLines
- heading
- plainHeading
- markdown.ts