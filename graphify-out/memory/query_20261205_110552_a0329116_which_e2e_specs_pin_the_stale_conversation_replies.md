---
type: "query"
date: "2026-12-05T11:05:52.027975+00:00"
question: "Which e2e specs pin the stale conversation replies and the dark-emphasis The AI locator, and where are their helpers defined?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["conversation-menu-click.spec.ts,terminal-theme.spec.ts,dark-emphasis-helpers.ts,readingStyles(),renderEmphasis()"]
---

# Q: Which e2e specs pin the stale conversation replies and the dark-emphasis The AI locator, and where are their helpers defined?

## Answer

e2e/conversation-menu-click.spec.ts (OPTION_LABELS L19, FOCUS_OUTLINE L29) pins transcript replies; e2e/terminal-theme.spec.ts (L1) selects the The AI bold span; readingStyles() in e2e/dark-emphasis-helpers.ts L24 reads computed styles and was left unchanged; renderEmphasis() in src/ui/markdown/renderMarkdown.ts L144 emits the markup. Verified the accepted strings directly in src/content/authored/conversation-topics.ts L187-188.

## Outcome

- Signal: useful

## Source Nodes

- conversation-menu-click.spec.ts,terminal-theme.spec.ts,dark-emphasis-helpers.ts,readingStyles(),renderEmphasis()