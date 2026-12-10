---
type: "query"
date: "2026-12-10T06:22:45.049356+00:00"
question: "FS8 commandReferenceView GameViewData Terminal setText builder seam tokens expansion"
contributor: "graphify"
outcome: "useful"
source_nodes: ["GameViewData Terminal viewBuilders.ts isActorOutOfRoom() displayNameOf() putInteraction() takeInteraction() isOpenable()"]
---

# Q: FS8 commandReferenceView GameViewData Terminal setText builder seam tokens expansion

## Answer

Canonical builder home is src/application/game/viewBuilders.ts (pinned commandReferenceView, not yet implemented); GameViewData in src/application/GameViewData.ts carries the optional field; Terminal in src/ui/Terminal.ts owns setText seam. Eligibility owners: ItemVisibility, InteractionRules putInteraction/takeInteraction, shared isOpenable/isUnlocked, TopicSelection isActorOutOfRoom, displayNames displayNameOf.

## Outcome

- Signal: useful

## Source Nodes

- GameViewData Terminal viewBuilders.ts isActorOutOfRoom() displayNameOf() putInteraction() takeInteraction() isOpenable()