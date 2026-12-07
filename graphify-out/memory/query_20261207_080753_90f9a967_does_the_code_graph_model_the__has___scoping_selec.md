---
type: "query"
date: "2026-12-07T08:07:53.356101+00:00"
question: "Does the code graph model the :has() scoping selector or CSS rule ownership?"
contributor: "graphify"
outcome: "dead_end"
source_nodes: ["src_ui_style"]
---

# Q: Does the code graph model the :has() scoping selector or CSS rule ownership?

## Answer

No. The graph is AST-based and CSS rules are not nodes. src_ui_style is the single stylesheet concept (degree 1, imported by src/main.ts L3), so selector-level questions must be answered by reading src/ui/style.css directly. This round scoped the viewport fill to #app:has(> .window > .title-overlay) with 100vh then 100dvh.

## Outcome

- Signal: dead_end

## Source Nodes

- src_ui_style