---
type: "query"
date: "2026-12-11T20:47:29.015564+00:00"
question: "p-sched-hazards revision routed-back alignments H-GAP-01 E-PHASE-02 E-CASC-01 Z-STATE-01 canonical HazardSystem isInitialRoom Scheduler"
contributor: "graphify"
outcome: "useful"
source_nodes: ["HazardSystem", "isInitialRoom", "Scheduler"]
---

# Q: p-sched-hazards revision routed-back alignments H-GAP-01 E-PHASE-02 E-CASC-01 Z-STATE-01 canonical HazardSystem isInitialRoom Scheduler

## Answer

Canonical: HazardSystem src/core/hazards/HazardSystem.ts:L14, isInitialRoom() L38 (turn===1 gate, P-02), Scheduler src/core/scheduling/Scheduler.ts:L7 tick announces scheduled remainingTurns 0 before effect events (P-16). Routed-back fixtures aligned to phase-4 turn 1 (Game increments turn at Game.ts:L477); E-PHASE-02 expected list gains scheduled first and its no-kind guard exempts canonical scheduled payload.

## Outcome

- Signal: useful

## Source Nodes

- HazardSystem
- isInitialRoom
- Scheduler