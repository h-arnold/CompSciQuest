---
type: "query"
date: "2026-11-28T18:28:54.712278+00:00"
question: "Do C-05, E-02 and E-04 slot tests conflict with canonical validation and save semantics?"
contributor: "graphify"
outcome: "dead_end"
source_nodes: ["Game,loadSlot,saveSlot,validate,MetaAction,SaveManager"]
---

# Q: Do C-05, E-02 and E-04 slot tests conflict with canonical validation and save semantics?

## Answer

Yes: E-02 seeds a slot with unknown world/area/room IDs which validate rejects as invalid-content (storage-schema.md §8.1/§10); C-05 and E-04 save to the seeded slot before loading and then expect the pre-save turn, contradicting application-and-ui.md §4.1 save-slot writes its slot key. Cannot be reconciled without changing tests or inventing behaviour.

## Outcome

- Signal: dead_end

## Source Nodes

- Game,loadSlot,saveSlot,validate,MetaAction,SaveManager