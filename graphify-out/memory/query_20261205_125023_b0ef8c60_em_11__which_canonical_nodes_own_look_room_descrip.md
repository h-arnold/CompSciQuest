---
type: "query"
date: "2026-12-05T12:50:23.516815+00:00"
question: "EM-11: which canonical nodes own look room-description re-read, the message discriminator and marker resolution, and is any node duplicated or bypassed?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["describeRoom(),formatEvent(),resolveEntityMarkers(),roomEntryLines(),Effect,GameEvent,EffectApplier"]
---

# Q: EM-11: which canonical nodes own look room-description re-read, the message discriminator and marker resolution, and is any node duplicated or bypassed?

## Answer

describeRoom() (src/core/commands/verbs/index.ts:L90) sets the roomDescription discriminator on the message Effect; EffectApplier.ts (L162) propagates it to the message GameEvent; formatEvent() (src/ui/formatEvent.ts:L51) resolves markers per line via resolveEntityMarkers() only when set, reusing capitaliseFirst()/visibleName(); roomEntryLines() (src/core/RoomText.ts:L7) remains the sole four-part shape helper. No duplicate canonical node, no bypass, no new hub, no core->ui/application/storage edge.

## Outcome

- Signal: useful

## Source Nodes

- describeRoom(),formatEvent(),resolveEntityMarkers(),roomEntryLines(),Effect,GameEvent,EffectApplier