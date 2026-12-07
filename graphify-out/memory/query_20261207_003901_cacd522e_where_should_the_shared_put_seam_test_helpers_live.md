---
type: "query"
date: "2026-12-07T00:39:01.645806+00:00"
question: "Where should the shared put-seam test helpers live after splitting RubbishChutePut.test.ts?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["RubbishChutePut.test.ts", "putEffects()", "contextFor()", "applyEffects()", "isMessage()", "interactionLine()", "chuteLine()", "RubbishChuteProtection.test.ts", "putSeam.ts"]
---

# Q: Where should the shared put-seam test helpers live after splitting RubbishChutePut.test.ts?

## Answer

Extract contextFor, putEffects, applyEffects, isMessage, interactionLine and chuteLine into tests/fixtures/putSeam.ts; keep RC-PUT-01..10 in tests/turn/RubbishChutePut.test.ts and move RC-PUT-12..19 to tests/turn/RubbishChuteProtection.test.ts.

## Outcome

- Signal: useful

## Source Nodes

- RubbishChutePut.test.ts
- putEffects()
- contextFor()
- applyEffects()
- isMessage()
- interactionLine()
- chuteLine()
- RubbishChuteProtection.test.ts
- putSeam.ts