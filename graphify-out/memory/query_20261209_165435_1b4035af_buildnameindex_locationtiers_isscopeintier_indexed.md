---
type: "query"
date: "2026-12-09T16:54:35.878409+00:00"
question: "buildNameIndex locationTiers isScopeInTier IndexedOwner areaId roomId ScopedNameAreaTier"
contributor: "graphify"
outcome: "useful"
source_nodes: ["buildNameIndex", "locationTiers", "isScopeInTier", "IndexedOwner", "areaPairForRoom"]
---

# Q: buildNameIndex locationTiers isScopeInTier IndexedOwner areaId roomId ScopedNameAreaTier

## Answer

Scenery owners in buildNameIndex lacked areaId, so area-scoped scenery aliases could never match. Stamp each scenery owner with locationTiers(bundle, room.id).areaId, the one composition over areaPairForRoom.

## Outcome

- Signal: useful

## Source Nodes

- buildNameIndex
- locationTiers
- isScopeInTier
- IndexedOwner
- areaPairForRoom