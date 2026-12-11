---
type: "query"
date: "2026-12-11T08:16:54.645096+00:00"
question: "quest-render-format Revision 2: canonical nodes for slot-independent embedded-topic dedupe and helper forms"
contributor: "graphify"
outcome: "useful"
source_nodes: ["variantLines", "artefactLines", "DedupeRegistry", "seenEarlierLine", "topicBodyLines"]
---

# Q: quest-render-format Revision 2: canonical nodes for slot-independent embedded-topic dedupe and helper forms

## Answer

Pin red tests against variantLines() tools/content/render/variants.ts L208, artefactLines() tools/content/render/artefacts/rooms-items.ts L276, DedupeRegistry tools/content/render/markdown.ts L155, seenEarlierLine() L171, topicBodyLines() tools/content/render/artefacts/actors-topics.ts L79. Embedded topics register in the same dedupe registry as standalone topics; slice renders bypass the registry.

## Outcome

- Signal: useful

## Source Nodes

- variantLines
- artefactLines
- DedupeRegistry
- seenEarlierLine
- topicBodyLines