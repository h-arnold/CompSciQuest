---
type: "query"
date: "2026-12-05T13:15:50.063242+00:00"
question: "EM-02: where do entity marker resolution, fixed classes, transcript style probes and the generated-description E2E helper live?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["formatEvent()", "resolveEntityMarkers()", "capitaliseFirst()", "renderEntityText()", "ENTITY_CLASSES", "renderedDescription()", "ReadingStyles", "helpStyles()"]
---

# Q: EM-02: where do entity marker resolution, fixed classes, transcript style probes and the generated-description E2E helper live?

## Answer

formatEvent()/resolveEntityMarkers()/capitaliseFirst() in src/ui/formatEvent.ts:L51/L37/L18 resolve markers from the injected bundle (actor displayName then first alias, item name) with sentence-start capitalisation; renderEntityText()/ENTITY_CLASSES in src/ui/markdown/renderMarkdown.ts:L213/L13 emit allowlisted spans; ReadingStyles/helpStyles in e2e/dark-emphasis-helpers.ts:L5/L60 and renderedDescription() in e2e/content-generated.spec.ts mirror the rendering before comparison.

## Outcome

- Signal: useful

## Source Nodes

- formatEvent()
- resolveEntityMarkers()
- capitaliseFirst()
- renderEntityText()
- ENTITY_CLASSES
- renderedDescription()
- ReadingStyles
- helpStyles()