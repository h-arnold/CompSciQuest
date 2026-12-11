---
type: "query"
date: "2026-12-11T07:34:45.506748+00:00"
question: "quest-render-format slice: canonical renderer nodes for variant display, headings, dedupe pointer and artefact lead-ins"
contributor: "graphify"
outcome: "useful"
source_nodes: ["variantLines", "coveredTextLines", "heading", "artefactLines", "renderDocument", "DedupeRegistry", "seenEarlierLine", "topicBodyLines"]
---

# Q: quest-render-format slice: canonical renderer nodes for variant display, headings, dedupe pointer and artefact lead-ins

## Answer

Pin red tests against variantLines() tools/content/render/variants.ts L97, coveredTextLines() L85, heading() tools/content/render/markdown.ts L22, plainHeading() L32, boldLabel() L39, seenEarlierLine() L96, artefactLines() tools/content/render/artefacts/rooms-items.ts L264, topicBodyLines() tools/content/render/artefacts/actors-topics.ts L75, renderDocument() tools/content/render/document.ts L472, DedupeRegistry markdown.ts L80. Artefact and block titles become bold lead-ins; variant text follows P3 selected-only display through variantLines/variantOnlyLines.

## Outcome

- Signal: useful

## Source Nodes

- variantLines
- coveredTextLines
- heading
- artefactLines
- renderDocument
- DedupeRegistry
- seenEarlierLine
- topicBodyLines