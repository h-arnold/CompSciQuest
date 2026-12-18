---
type: "query"
date: "2026-12-18T09:26:37.579185+00:00"
question: "Where are the canonical SaveManager save envelope build/validate/download nodes and exact-shape test helpers"
contributor: "graphify"
outcome: "useful"
source_nodes: ["SaveManager,.buildDto(),.validate(),.save(),.saveSlot(),SaveDto,Game,.download(),makeEnvelope(),envelopeText()"]
---

# Q: Where are the canonical SaveManager save envelope build/validate/download nodes and exact-shape test helpers

## Answer

BuildDto/validate/save/saveSlot live on SaveManager (src/application/SaveManager.ts L55-66); download on Game (src/application/Game.ts L50-58, impl L306); SaveDto at src/application/SaveDto.ts L4; exact-shape helpers makeEnvelope()/envelopeText() at tests/fixtures/persistence.ts L202/L227.

## Outcome

- Signal: useful

## Source Nodes

- SaveManager,.buildDto(),.validate(),.save(),.saveSlot(),SaveDto,Game,.download(),makeEnvelope(),envelopeText()