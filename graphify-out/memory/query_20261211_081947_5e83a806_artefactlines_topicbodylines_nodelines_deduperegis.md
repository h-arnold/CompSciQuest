---
type: "query"
date: "2026-12-11T08:19:47.028497+00:00"
question: "artefactLines topicBodyLines nodeLines DedupeRegistry seenEarlierLine (quest-render-format Revision 2 embedded-topic dedupe)"
contributor: "graphify"
outcome: "useful"
---

# Q: artefactLines topicBodyLines nodeLines DedupeRegistry seenEarlierLine (quest-render-format Revision 2 embedded-topic dedupe)

## Answer

Query located nodeLines/topicBodyLines actors-topics.ts, seenEarlierLine/DedupeRegistry markdown.ts, artefactLines rooms-items.ts. Revision 2 registers embedded topic IDs in the same dedupe registry in nodeLines (slice-guarded), reuses seenEarlierLine and variantOnlyLines isRepeat form for repeats, and threads isRepeat explicitly through topicBodyLines VariantTextOptions. QR-DUP-01 embedded tests and slice guard pass; no second pointer or walk added.

## Outcome

- Signal: useful