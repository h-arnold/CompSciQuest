---
type: "query"
date: "2026-12-11T20:45:26.482012+00:00"
question: "p-sched-hazards: Scheduler ScheduledEvent repeatEveryTurns HazardSystem isInitialRoom on-schedule ComposedReaction EffectApplier daemon materialisation and fire-time scheduled delivery owners"
contributor: "graphify"
outcome: "useful"
source_nodes: ["Scheduler", "ScheduledEvent", "isInitialRoom()", "HazardSystem", "ComposedReaction", "EffectApplier"]
---

# Q: p-sched-hazards: Scheduler ScheduledEvent repeatEveryTurns HazardSystem isInitialRoom on-schedule ComposedReaction EffectApplier daemon materialisation and fire-time scheduled delivery owners

## Answer

Single owners confirmed: EffectApplier schedule case materialises daemon repeat; Scheduler tick is sole fire-time scheduled producer; HazardSystem isInitialRoom and on-schedule matcher are sole gates; ComposedReaction forwards tick events to hazards only. No duplicate canonical node, new hub, cross-layer edge or cycle after graphify update.

## Outcome

- Signal: useful

## Source Nodes

- Scheduler
- ScheduledEvent
- isInitialRoom()
- HazardSystem
- ComposedReaction
- EffectApplier