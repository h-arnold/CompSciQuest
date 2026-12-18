---
type: "query"
date: "2026-12-18T09:40:47.313495+00:00"
question: "Where are the canonical save envelope .buildDto() .validate() .save() .saveSlot() SaveDto SAVE_KEY Game .download() makeEnvelope() envelopeText() owners?"
contributor: "graphify"
outcome: "useful"
---

# Q: Where are the canonical save envelope .buildDto() .validate() .save() .saveSlot() SaveDto SAVE_KEY Game .download() makeEnvelope() envelopeText() owners?

## Answer

SaveManager.ts owns .buildDto() L447/.validate() L454/.save() L540/.saveSlot() L551; SaveDto.ts L4; Game.download() Game.ts L306; test helpers in tests/fixtures/persistence.ts L202/L227.

## Outcome

- Signal: useful