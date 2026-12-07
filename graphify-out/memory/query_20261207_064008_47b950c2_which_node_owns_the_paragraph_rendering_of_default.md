---
type: "query"
date: "2026-12-07T06:40:08.400981+00:00"
question: "Which node owns the paragraph rendering of DEFAULT_TITLE_COPY.objective in the title overlay?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["src_ui_style", "TitleScreen", "DEFAULT_TITLE_COPY"]
---

# Q: Which node owns the paragraph rendering of DEFAULT_TITLE_COPY.objective in the title overlay?

## Answer

TitleScreen (src/ui/TitleScreen.ts L26) renders DEFAULT_TITLE_COPY.objective into a plain .title-objective paragraph; src_ui_style is the CSS community node and had no .title-objective rule. A minimal .title-objective { white-space: pre-line } rule was added so the six literal-newline paragraphs keep their breaks while other whitespace still collapses. Copy string, DOM structure and tests unchanged.

## Outcome

- Signal: useful

## Source Nodes

- src_ui_style
- TitleScreen
- DEFAULT_TITLE_COPY