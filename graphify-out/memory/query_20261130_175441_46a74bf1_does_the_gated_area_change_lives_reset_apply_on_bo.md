---
type: "query"
date: "2026-11-30T17:54:41.604472+00:00"
question: "Does the gated area-change lives reset apply on both legs through room-1-2-concourse in the return direction from room-archive-loft"
contributor: "graphify"
outcome: "useful"
source_nodes: ["src/core/effects/EffectApplier.ts,src/content/AreaDefinition.ts"]
---

# Q: Does the gated area-change lives reset apply on both legs through room-1-2-concourse in the return direction from room-archive-loft

## Answer

Yes, per the canonical rule in src/core/effects/EffectApplier.ts areaChangeEvents: the reset to the destination area's lives applies only when every quiz and puzzle of the DEPARTED area is solved. Hub to dome resets lives (area-network-hub has no quizzes or puzzles). Loft to dome does NOT reset unless the Relay Tower's quizzes are all passed and puzzles solved, so a minimal crafted loft seed keeps lives carrying across on that leg; the dome to hub leg then does reset because the dome satisfies the gate. Observed live: lives 2 carried into the dome from the loft, then reset to 3 entering the hub.

## Outcome

- Signal: useful

## Source Nodes

- src/core/effects/EffectApplier.ts,src/content/AreaDefinition.ts