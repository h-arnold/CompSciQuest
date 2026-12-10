---
type: "query"
date: "2026-12-10T19:51:22.123296+00:00"
question: "Where do nested node topics and quiz questions get their heading level, and which markdown primitive builds it?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["nodeLines(),questionLines(),heading(),plainHeading(),variantLines(),topicPrompt(),textOr(),ArtefactRenderOptions,Quiz,QuizQuestion,ConversationTopic"]
---

# Q: Where do nested node topics and quiz questions get their heading level, and which markdown primitive builds it?

## Answer

nodeLines() in actors-topics.ts L98 calls heading(level + 1) for each embedded topic; questionLines() in puzzles-quizzes.ts L68 calls heading(level) for each question; heading() (markdown.ts L22) is the one primitive that repeats '#', so both printers emit H7 under a grouped step's H6 artefact heading. The non-heading conventions live in plainHeading() (L28) and variantLines() (variants.ts L97).

## Outcome

- Signal: useful

## Source Nodes

- nodeLines(),questionLines(),heading(),plainHeading(),variantLines(),topicPrompt(),textOr(),ArtefactRenderOptions,Quiz,QuizQuestion,ConversationTopic