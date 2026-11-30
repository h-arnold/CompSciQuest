---
type: "query"
date: "2026-11-30T11:33:20.421863+00:00"
question: "Which canonical nodes own the three item use producer test files and authored use set-flag effects?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["authoredUseEffects()", "AuthoredUseInteraction", "ItemUseProducers.test.ts", "ItemUseTurns.test.ts", "TraceProducerEvents.test.ts", "ContentBundle"]
---

# Q: Which canonical nodes own the three item use producer test files and authored use set-flag effects?

## Answer

Canonical producer owner is authoredUseEffects() in src/core/commands/InteractionRules.ts:407 with AuthoredUseInteraction at :27. The three re-anchor targets are ItemUseProducers.test.ts:1 (expectProducer :37, ProducerCase :27), ItemUseTurns.test.ts:1 (EXPECTED_FLAGS :24, PRODUCER_CASES :45, EXPECTED_PUZZLES :165) and TraceProducerEvents.test.ts:1. TargetedUseFlags.test.ts:1 also derives flags from the ContentBundle dynamically; treat as a separate dynamic approach, not a duplicate canonical owner to bless.

## Outcome

- Signal: useful

## Source Nodes

- authoredUseEffects()
- AuthoredUseInteraction
- ItemUseProducers.test.ts
- ItemUseTurns.test.ts
- TraceProducerEvents.test.ts
- ContentBundle