---
type: "query"
date: "2026-12-05T12:21:10.285163+00:00"
question: "Where do entity affordance markers resolve and render?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["formatEvent(),renderEntityText(),entityMarkerFindings(),READING_THE_ROOM"]
---

# Q: Where do entity affordance markers resolve and render?

## Answer

formatEvent() resolves / against ContentBundle in src/ui/formatEvent.ts; renderEntityText() emits fixed-class spans in src/ui/markdown/renderMarkdown.ts; validateCards() reports findings via content-ids in tools/content/gates/contentIds.ts

## Outcome

- Signal: useful

## Source Nodes

- formatEvent(),renderEntityText(),entityMarkerFindings(),READING_THE_ROOM