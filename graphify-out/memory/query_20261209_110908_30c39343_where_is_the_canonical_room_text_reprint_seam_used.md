---
type: "query"
date: "2026-12-09T11:09:08.187616+00:00"
question: "Where is the canonical room-text reprint seam used to re-anchor the two stale poster-use message assertions in ROOM-VARIANT-REPRINT-01?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["roomVariantReprint(", ")", "lookHandler()", "neutralContext()", "variantsOf()", "EffectApplier", "ConditionalUseSeam.test.ts", "SuccessSignalling.test.ts"]
---

# Q: Where is the canonical room-text reprint seam used to re-anchor the two stale poster-use message assertions in ROOM-VARIANT-REPRINT-01?

## Answer

lookHandler() in src/core/commands/verbs/worldHandlers.ts with neutralContext() from src/core/rules/ConditionContext.ts plus the turn world is the canonical builder; roomVariantReprint() in src/core/effects/roomVariantReprint.ts calls it for a set-flag consumed by a current-room variant. Both stale tests now derive the expected event from that seam and assert the exact ordered message stream.

## Outcome

- Signal: useful

## Source Nodes

- roomVariantReprint(
- )
- lookHandler()
- neutralContext()
- variantsOf()
- EffectApplier
- ConditionalUseSeam.test.ts
- SuccessSignalling.test.ts