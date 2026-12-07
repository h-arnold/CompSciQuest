---
type: "query"
date: "2026-12-07T06:38:35.821530+00:00"
question: "Which node owns the title overlay overflow fix, and what keeps the top reachable at small viewports?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["src_ui_style", "TitleScreen", ".overlayPresent()", ".dismissOverlayAfterFirstBatch()"]
---

# Q: Which node owns the title overlay overflow fix, and what keeps the top reachable at small viewports?

## Answer

src/ui/style.css is the CSS community node src_ui_style; .title-overlay is not an individual graph node. The .title-overlay rule now sets overflow-y: auto and justify-content: safe center (with a plain center fallback), keeping position/inset/display/flex-direction/align-items/gap/padding/box-sizing/background unchanged. Safe alignment falls back to start when content overflows, so the h1 stays reachable; no other screen is restyled.

## Outcome

- Signal: useful

## Source Nodes

- src_ui_style
- TitleScreen
- .overlayPresent()
- .dismissOverlayAfterFirstBatch()