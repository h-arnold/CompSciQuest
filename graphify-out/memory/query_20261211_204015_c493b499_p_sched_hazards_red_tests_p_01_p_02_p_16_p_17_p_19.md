---
type: "query"
date: "2026-12-11T20:40:15.598708+00:00"
question: "p-sched-hazards red tests P-01 P-02 P-16 P-17 P-19 canonical owners Scheduler ScheduledEvent HazardSystem isInitialRoom ComposedReaction EffectApplier"
contributor: "graphify"
outcome: "useful"
source_nodes: ["Scheduler", "ScheduledEvent", "HazardSystem", "isInitialRoom", "ComposedReaction", "EffectApplier"]
---

# Q: p-sched-hazards red tests P-01 P-02 P-16 P-17 P-19 canonical owners Scheduler ScheduledEvent HazardSystem isInitialRoom ComposedReaction EffectApplier

## Answer

Canonical nodes: Scheduler src/core/scheduling/Scheduler.ts:L7, ScheduledEvent src/core/scheduling/ScheduledEvent.ts:L4, HazardSystem src/core/hazards/HazardSystem.ts:L14, isInitialRoom() ibid L37, ComposedReaction src/application/ComposedReaction.ts:L19, EffectApplier src/core/effects/EffectApplier.ts:L29 schedule case L182. No duplicate canonical owner; fixture labels in tests/fixtures/mechanics.ts are wrappers. repeatEveryTurns and on-schedule have no label nodes (field/condition names); expanded via fuse/daemon section node docs/developer/shared-rules.md:L319.

## Outcome

- Signal: useful

## Source Nodes

- Scheduler
- ScheduledEvent
- HazardSystem
- isInitialRoom
- ComposedReaction
- EffectApplier