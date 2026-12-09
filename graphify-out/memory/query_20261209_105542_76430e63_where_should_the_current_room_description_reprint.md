---
type: "query"
date: "2026-12-09T10:55:42.510033+00:00"
question: "Where should the current-room description reprint on a variant flag change be emitted, and which canonical owners should it reuse?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["applyStateEffect()", "roomVariantReprint()", "lookHandler()", "variantsOf()", "neutralContext()", "conversationOf()"]
---

# Q: Where should the current-room description reprint on a variant flag change be emitted, and which canonical owners should it reuse?

## Answer

roomVariantReprint() in src/core/effects/roomVariantReprint.ts is called from applyStateEffect()'s set-flag branch in src/core/effects/EffectApplier.ts. It walks variantsOf(room.description) with a recursive flag-set check, scopes to conversationOf(state), and reuses lookHandler()/describeRoom() with neutralContext() spread with the injected world. EffectApplier's message branch converts the resulting effect to the roomDescription GameEvent. All five red tests and the full suite pass.

## Outcome

- Signal: useful

## Source Nodes

- applyStateEffect()
- roomVariantReprint()
- lookHandler()
- variantsOf()
- neutralContext()
- conversationOf()