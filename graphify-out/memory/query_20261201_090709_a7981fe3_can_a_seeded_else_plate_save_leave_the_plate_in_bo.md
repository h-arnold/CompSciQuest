---
type: "query"
date: "2026-12-01T09:07:09.523806+00:00"
question: "Can a seeded else plate save leave the plate in both the player inventory and room-colour-court?"
contributor: "graphify"
outcome: "corrected"
correction: "Strip the item from all owners before reseeding the player inventory."
source_nodes: ["hasUniqueItemOwnership()", "saveStorage()"]
---

# Q: Can a seeded else plate save leave the plate in both the player inventory and room-colour-court?

## Answer

No. SaveManager hasUniqueItemOwnership() rejects duplicate owners, so Continue is disabled on the title screen. Remove the plate from every room and NPC inventory before assigning it to the player.

## Outcome

- Signal: corrected
- Correction: Strip the item from all owners before reseeding the player inventory.

## Source Nodes

- hasUniqueItemOwnership()
- saveStorage()