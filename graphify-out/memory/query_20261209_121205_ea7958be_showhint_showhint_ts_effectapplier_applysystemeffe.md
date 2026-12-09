---
type: "duplication-audit"
date: "2026-12-09T12:12:05.142155+00:00"
question: "showHint showHint.ts EffectApplier applySystemEffect hint-shown hint-penalty-applied"
contributor: "graphify"
outcome: "useful"
source_nodes: ["showHint", "showHint.ts", "EffectApplier", "applySystemEffect"]
---

# Q: showHint showHint.ts EffectApplier applySystemEffect hint-shown hint-penalty-applied

## Answer

Moved showHint() verbatim to src/core/effects/showHint.ts as the single primary export, imported back into EffectApplier.ts; dispatch unchanged. Restored all HEAD comment invariants and top-level blank lines; EffectApplier.ts is 598 lines. One showHint() node at showHint.ts L11, no duplicate, no new hub, no cross-layer edge, no new cycle. Focused 9/9 and full 1517/1517 tests green.

## Outcome

- Signal: useful

## Source Nodes

- showHint
- showHint.ts
- EffectApplier
- applySystemEffect