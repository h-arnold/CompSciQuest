---
type: "query"
date: "2026-12-04T07:45:55.208464+00:00"
question: "unlock-text-seam: where do unlockText, itemShape, bundleOf() and unlockHandler() live and who consumes the field?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["unlockHandler(),ItemDefinition,itemShape,bundleOf(),useTextOf()"]
---

# Q: unlock-text-seam: where do unlockText, itemShape, bundleOf() and unlockHandler() live and who consumes the field?

## Answer

ItemDefinition.unlockText declared in src/content/ItemDefinition.ts after useText; validated by itemShape (tools/content/schema.ts L41); copied verbatim by bundleOf() item mapping (tools/content/adapt.ts); consumed on the unlock success path only by unlockHandler() (src/core/commands/verbs/index.ts L184, target's field with fixed fallback). No duplication: one declaration, one validation, one copy, one consumer.

## Outcome

- Signal: useful

## Source Nodes

- unlockHandler(),ItemDefinition,itemShape,bundleOf(),useTextOf()