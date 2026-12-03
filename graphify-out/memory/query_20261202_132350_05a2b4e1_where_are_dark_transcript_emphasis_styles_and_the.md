---
type: "query"
date: "2026-12-02T13:23:50.657971+00:00"
question: "Where are dark transcript emphasis styles and the terminal theme E2E probe defined?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["ThemeToggle,ThemeStyles,renderEmphasis(),boldItalicMarker(),terminal-theme.spec.ts,src_ui_style"]
---

# Q: Where are dark transcript emphasis styles and the terminal theme E2E probe defined?

## Answer

ThemeToggle applies data-theme in src/ui/ThemeToggle.ts L47; renderEmphasis()/boldItalicMarker() build strong>em in renderMarkdown.ts; terminal-theme.spec.ts L41 themeStyles() and the new helper e2e/dark-emphasis-helpers.ts read computed styles; dark CSS rules under :root[data-theme='dark'] are absent, confirmed by the red test.

## Outcome

- Signal: useful

## Source Nodes

- ThemeToggle,ThemeStyles,renderEmphasis(),boldItalicMarker(),terminal-theme.spec.ts,src_ui_style