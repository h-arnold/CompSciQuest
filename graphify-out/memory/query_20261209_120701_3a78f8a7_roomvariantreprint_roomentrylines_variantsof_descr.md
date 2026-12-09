---
type: "query"
date: "2026-12-09T12:07:01.814419+00:00"
question: "roomVariantReprint roomEntryLines variantsOf describeRoom lookHandler RoomSummary GameViewData formatEvent GameEvent ConditionEvaluator item-moved current-room description variant reprint room guidance lines"
contributor: "graphify"
outcome: "useful"
source_nodes: ["roomVariantReprint(),doesConditionUseFact(),reprintForFact(),roomEntryLines(),RoomSummary,GameEvent,GameViewData,formatEvent(),variantsOf()"]
---

# Q: roomVariantReprint roomEntryLines variantsOf describeRoom lookHandler RoomSummary GameViewData formatEvent GameEvent ConditionEvaluator item-moved current-room description variant reprint room guidance lines

## Answer

The current-room variant reprint seam is roomVariantReprint()/doesConditionUseFact() in src/core/effects/roomVariantReprint.ts, invoked as reprintForFact() from EffectApplier.ts; roomEntryLines() in RoomText.ts gives the look-style entry shape, and RoomSummary/GameEvent carry the room text. Browser check confirmed the has-item variant reprinted immediately after take practice block with no look.

## Outcome

- Signal: useful

## Source Nodes

- roomVariantReprint(),doesConditionUseFact(),reprintForFact(),roomEntryLines(),RoomSummary,GameEvent,GameViewData,formatEvent(),variantsOf()