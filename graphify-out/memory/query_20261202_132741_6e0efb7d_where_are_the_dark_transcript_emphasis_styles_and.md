---
type: "query"
date: "2026-12-02T13:27:41.866960+00:00"
question: "Where are the dark transcript emphasis styles and the theme foreground tokens that UI-DARK-EMPHASIS-01 needs?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["ThemeToggle", "ThemeStyles", "renderEmphasis()", "boldItalicMarker()", "terminal-theme.spec.ts", "src_ui_style", "OutputLog", "HelpPanel", "GameWindow"]
---

# Q: Where are the dark transcript emphasis styles and the theme foreground tokens that UI-DARK-EMPHASIS-01 needs?

## Answer

src/ui/style.css is the sole stylesheet. Palette tokens live in :root (L3-18) and :root[data-theme='dark'] (L20-33); transcript reading colour belongs in .output-log (L218-229); the dark-scoped .output-log strong underline rule belongs with transcript typography (L263-270). No duplicate stylesheet and no bypass: d9def7, --reading-fg and --strong-fg occur nowhere else in src, e2e, tests or docs. CSS introduces no cross-layer import edge or new hub.

## Outcome

- Signal: useful

## Source Nodes

- ThemeToggle
- ThemeStyles
- renderEmphasis()
- boldItalicMarker()
- terminal-theme.spec.ts
- src_ui_style
- OutputLog
- HelpPanel
- GameWindow