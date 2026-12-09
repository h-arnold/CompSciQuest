---
type: "query"
date: "2026-12-09T11:17:57.991295+00:00"
question: "Final source: which canonical owners does the room-variant reprint use, and does it depend on a conversation session?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["applyStateEffect()", "roomVariantReprint()", "lookHandler()", "variantsOf()", "neutralContext()"]
---

# Q: Final source: which canonical owners does the room-variant reprint use, and does it depend on a conversation session?

## Answer

roomVariantReprint() in src/core/effects/roomVariantReprint.ts has seven graph edges: incoming imports/calls from EffectApplier.ts and applyStateEffect(), outgoing calls to variantsOf(), doesConditionUseFlag(), neutralContext() and lookHandler(). There is no conversationOf() dependency and no type-only cycle. Every set-flag effect whose flag is consumed by a current-room variant reprints.

## Outcome

- Signal: useful

## Source Nodes

- applyStateEffect()
- roomVariantReprint()
- lookHandler()
- variantsOf()
- neutralContext()