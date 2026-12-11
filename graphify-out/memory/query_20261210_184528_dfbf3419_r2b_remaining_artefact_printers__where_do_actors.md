---
type: "query"
date: "2026-12-10T18:45:28.836666+00:00"
question: "R2b remaining artefact printers: where do actors, topics, nodes, puzzles, quizzes, hazards, hints and level-charged hazards render?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["artefactLines()", "hazardPlacementLines()", "actorEntryLines()", "topicBodyLines()", "nodeLines()", "puzzleLines()", "quizLines()", "hazardLines()", "hintLines()", "specTopicLine()"]
---

# Q: R2b remaining artefact printers: where do actors, topics, nodes, puzzles, quizzes, hazards, hints and level-charged hazards render?

## Answer

artefactLines() dispatches every slot from rooms-items.ts; the domain printers live in artefacts/actors-topics.ts, puzzles-quizzes.ts and hazards-hints.ts; hazardPlacementLines() places quest/group hazards before entries; document.ts owns the Markdown emission and doc levels.

## Outcome

- Signal: useful

## Source Nodes

- artefactLines()
- hazardPlacementLines()
- actorEntryLines()
- topicBodyLines()
- nodeLines()
- puzzleLines()
- quizLines()
- hazardLines()
- hintLines()
- specTopicLine()
- renderDocument()