---
type: "query"
date: "2026-12-04T07:43:12.445831+00:00"
question: "unlock-text-seam: where do unlockText seam and card-to-bundle plumb live"
contributor: "graphify"
outcome: "useful"
source_nodes: ["cleanEntry()"]
---

# Q: unlock-text-seam: where do unlockText seam and card-to-bundle plumb live

## Answer

UTS-01/02 test the seam at unlockHandler() (src/core/commands/verbs/index.ts L184, success path L224-232, fixed message L231) reading the field from the target definition; UTS-03 tests itemShape (tools/content/schema.ts L40), parseCardSet() (L356), bundleOf() item mapping (tools/content/adapt.ts L183-208) and cleanEntry() (tools/content/emit.ts L21). Canonical nodes: unlockHandler(), ItemDefinition, itemShape, bundleOf(), cleanEntry().

## Outcome

- Signal: useful

## Source Nodes

- cleanEntry()