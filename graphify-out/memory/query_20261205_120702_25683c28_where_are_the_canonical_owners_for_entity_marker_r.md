---
type: "query"
date: "2026-12-05T12:07:02.924446+00:00"
question: "Where are the canonical owners for entity-marker resolution, DOM rendering and content validation?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["formatEvent()", "renderEntityText()", "checkContentIds()", "entityMarkerFindings()", "renderText()"]
---

# Q: Where are the canonical owners for entity-marker resolution, DOM rendering and content validation?

## Answer

Reused formatEvent() for ID resolution, renderText()/renderEntityText() for DOM-only spans and checkContentIds() for findings. No duplicate owner or cross-layer import added.

## Outcome

- Signal: useful

## Source Nodes

- formatEvent()
- renderEntityText()
- checkContentIds()
- entityMarkerFindings()
- renderText()