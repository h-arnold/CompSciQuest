---
type: "query"
date: "2026-12-05T13:16:04.042262+00:00"
question: "Why did the first EM-02-01 computed-style probe fail with 'missing .entity-npc span' after navigating to Intake Bay?"
contributor: "graphify"
outcome: "corrected"
correction: "Query spans following the last room heading, not children of the heading; pin a private browser page for MCP exploration."
source_nodes: ["entityMarkerStyles()", "renderEntityText()"]
---

# Q: Why did the first EM-02-01 computed-style probe fail with 'missing .entity-npc span' after navigating to Intake Bay?

## Answer

The room-entry blocks are siblings of the room heading h2 inside .output-log, not its children, so heading.parentElement was the log and its first NPC span came from the arrival room. Scope by compareDocumentPosition after the last h2. Separately, the shared Playwright MCP browser was concurrently closed by another session; use a private page from page.context().browser().newContext() inside one MCP call.

## Outcome

- Signal: corrected
- Correction: Query spans following the last room heading, not children of the heading; pin a private browser page for MCP exploration.

## Source Nodes

- entityMarkerStyles()
- renderEntityText()