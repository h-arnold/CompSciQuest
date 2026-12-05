---
type: "query"
date: "2026-12-05T13:02:09.717435+00:00"
question: "EM-03 re-run: after code-lead added the roomDescription discriminator, does look in converted rooms resolve entity markers to names with spans and capitalisation, and are tone wedges/register/mark still plain bold?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["describeRoom()", "lookHandler()", "resolveEntityMarkers()", "formatEvent()", "capitaliseFirst()", "EffectApplier", "renderEntityText()", "ENTITY_CLASSES"]
---

# Q: EM-03 re-run: after code-lead added the roomDescription discriminator, does look in converted rooms resolve entity markers to names with spans and capitalisation, and are tone wedges/register/mark still plain bold?

## Answer

PASS. Bounded play-tester re-run: ten look re-reads across room-arrival, switch-gallery, relay-hall, House of Wisdom and signal-vault from fresh New Games all resolve markers to canonical names with entity-npc/entity-item spans and sentence-initial capitalisation. register, mark and tone wedges stay strong with no entity class. No raw marker literals, plain echoes and command output. Finding 1 closed; EM-03 PASS with zero open findings.

## Outcome

- Signal: useful

## Source Nodes

- describeRoom()
- lookHandler()
- resolveEntityMarkers()
- formatEvent()
- capitaliseFirst()
- EffectApplier
- renderEntityText()
- ENTITY_CLASSES