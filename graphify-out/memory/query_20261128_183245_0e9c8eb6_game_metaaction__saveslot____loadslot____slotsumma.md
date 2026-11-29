---
type: "query"
date: "2026-11-28T18:32:45.225745+00:00"
question: "Game MetaAction .saveSlot() .loadSlot() .slotSummaries() GameViewData makeStateDto() makeBundle() .validate() Position 4.1 Meta actions 7.2 View data"
contributor: "graphify"
outcome: "useful"
source_nodes: ["Game", ".saveSlot()", ".loadSlot()", ".validate()", "makeStateDto()", "makeBundle()"]
---

# Q: Game MetaAction .saveSlot() .loadSlot() .slotSummaries() GameViewData makeStateDto() makeBundle() .validate() Position 4.1 Meta actions 7.2 View data

## Answer

Fixture corrections for C-05, E-02 and E-04 needed the canonical contracts: Game at src/application/Game.ts L47 intercepts slot meta and restores a slot DTO, SaveManager.validate at src/application/SaveManager.ts L56 validates the restored DTO against the injected bundle, and makeStateDto at tests/fixtures/persistence.ts L129 with makeBundle at L255 supplies bundle-declared positions such as world-stub/area-stub/room-stub-north. A save-slot writes the current live state, so a seeded slot must not be overwritten before a load assertion.

## Outcome

- Signal: useful

## Source Nodes

- Game
- .saveSlot()
- .loadSlot()
- .validate()
- makeStateDto()
- makeBundle()